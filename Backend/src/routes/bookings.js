const express = require('express');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const requireAuth = require('../middleware/requireAuth');
const TravelRoute = require('../models/TravelRoute');

const router = express.Router();

router.use(requireAuth);

router.get('/mine', async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.userId })
      .populate('route')
      .sort({ createdAt: -1 });
    return res.json(bookings);
  } catch (error) {
    return next(error);
  }
});

router.get('/', async (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Only admin accounts can view all bookings.' });
  }

  try {
    const bookings = await Booking.find()
      .populate({ path: 'route', match: { departureAt: { $gte: new Date() } } })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    return res.json(bookings.filter((booking) => booking.route));
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  let reservedRoute;
  const seats = Number(req.body.seats);

  if (!Number.isInteger(seats) || seats < 1 || seats > 6) {
    return res.status(400).json({ message: 'Choose between 1 and 6 seats.' });
  }
  if (typeof req.body.routeId !== 'string' || !mongoose.isValidObjectId(req.body.routeId)) {
    return res.status(400).json({ message: 'Choose a valid trip.' });
  }

  try {
    reservedRoute = await TravelRoute.findOneAndUpdate(
      { _id: req.body.routeId, departureAt: { $gte: new Date() }, availableSeats: { $gte: seats } },
      { $inc: { availableSeats: -seats } },
      { new: true }
    );
    if (!reservedRoute) {
      return res.status(409).json({ message: 'That trip no longer has enough seats available.' });
    }

    try {
      const booking = await Booking.create({
        customer: req.userId,
        route: reservedRoute.id,
        seats,
        total: reservedRoute.price * seats
      });
      await booking.populate('route');
      return res.status(201).json(booking);
    } catch (error) {
      await TravelRoute.updateOne({ _id: reservedRoute.id }, { $inc: { availableSeats: seats } });
      return next(error);
    }
  } catch (error) {
    return next(error);
  }
});

router.delete('/:bookingId', async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.bookingId)) {
    return res.status(400).json({ message: 'Choose a valid booking.' });
  }

  try {
    const booking = await Booking.findById(req.params.bookingId).populate('route');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (booking.customer.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'You can only cancel your own bookings.' });
    }
    if (booking.status !== 'confirmed') {
      return res.status(409).json({ message: 'This booking has already been cancelled.' });
    }
    if (!booking.route || booking.route.departureAt <= new Date()) {
      return res.status(409).json({ message: 'Only upcoming trips can be cancelled.' });
    }

    const cancelled = await Booking.findOneAndUpdate(
      { _id: booking.id, status: 'confirmed' },
      { $set: { status: 'cancelled' } },
      { new: true }
    ).populate('route');
    if (!cancelled) {
      return res.status(409).json({ message: 'This booking has already been cancelled.' });
    }

    try {
      const result = await TravelRoute.updateOne(
        { _id: cancelled.route.id },
        { $inc: { availableSeats: cancelled.seats } }
      );
      if (result.matchedCount !== 1) {
        await Booking.updateOne({ _id: cancelled.id, status: 'cancelled' }, { $set: { status: 'confirmed' } });
        return res.status(404).json({ message: 'The trip for this booking no longer exists.' });
      }
    } catch (error) {
      try {
        await Booking.updateOne({ _id: cancelled.id, status: 'cancelled' }, { $set: { status: 'confirmed' } });
      } catch (rollbackError) {
        console.error('Could not restore booking status after seat-release failure.', rollbackError);
      }
      return next(error);
    }

    return res.json(cancelled);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
