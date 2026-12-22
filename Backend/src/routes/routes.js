const express = require('express');
const City = require('../models/City');
const TravelRoute = require('../models/TravelRoute');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

router.get('/cities', async (req, res, next) => {
  try {
    const cities = await City.find().sort({ name: 1 }).select('name -_id');
    return res.json(cities.map((city) => city.name));
  } catch (error) {
    return next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const filter = { departureAt: { $gte: new Date() }, availableSeats: { $gt: 0 } };
    if (typeof req.query.from === 'string' && req.query.from.trim()) {
      filter.origin = new RegExp(req.query.from.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (typeof req.query.to === 'string' && req.query.to.trim()) {
      filter.destination = new RegExp(req.query.to.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (req.query.date !== undefined) {
      if (typeof req.query.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
        return res.status(400).json({ message: 'Enter a valid travel date.' });
      }
      const start = new Date(`${req.query.date}T00:00:00.000Z`);
      if (Number.isNaN(start.getTime()) || start.toISOString().slice(0, 10) !== req.query.date) {
        return res.status(400).json({ message: 'Enter a valid travel date.' });
      }
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      filter.departureAt = { $gte: new Date(Math.max(start.getTime(), Date.now())), $lt: end };
    }

    const routes = await TravelRoute.find(filter).sort({ departureAt: 1 }).limit(50);
    return res.json(routes);
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  if (req.userRole !== 'driver' && req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Only driver or admin accounts can publish trips.' });
  }

  const { origin, destination, departureAt, duration, price, availableSeats, vehicle } = req.body;
  const departure = new Date(departureAt);
  const fare = Number(price);
  const seats = Number(availableSeats);
  const requiredText = [origin, destination, duration, vehicle];

  if (requiredText.some((value) => typeof value !== 'string' || !value.trim() || value.trim().length > 100)) {
    return res.status(400).json({ message: 'Complete each trip detail using no more than 100 characters.' });
  }
  if (!Number.isFinite(departure.getTime()) || departure <= new Date()) {
    return res.status(400).json({ message: 'Choose a departure time in the future.' });
  }
  if (!Number.isFinite(fare) || fare < 0 || !Number.isInteger(seats) || seats < 1 || seats > 100) {
    return res.status(400).json({ message: 'Enter a valid fare and a seat count from 1 to 100.' });
  }

  try {
    const route = await TravelRoute.create({
      origin: origin.trim(),
      destination: destination.trim(),
      departureAt: departure,
      duration: duration.trim(),
      price: fare,
      availableSeats: seats,
      vehicle: vehicle.trim(),
      driverName: req.userName
    });
    return res.status(201).json(route);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
