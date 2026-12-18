const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

module.exports = async function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }

  if (typeof payload.sub !== 'string' || !mongoose.isValidObjectId(payload.sub)) {
    return res.status(401).json({ message: 'Your session is invalid. Please sign in again.' });
  }

  try {
    const user = await User.findById(payload.sub).select('name role');
    if (!user) {
      return res.status(401).json({ message: 'Your account is no longer available.' });
    }
    req.userId = user.id;
    req.userRole = user.role;
    req.userName = user.name;
    return next();
  } catch (error) {
    return next(error);
  }
};
