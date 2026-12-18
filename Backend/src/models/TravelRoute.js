const mongoose = require('mongoose');

const travelRouteSchema = new mongoose.Schema(
  {
    origin: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    departureAt: { type: Date, required: true },
    duration: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    availableSeats: { type: Number, required: true, min: 0 },
    vehicle: { type: String, required: true, trim: true },
    driverName: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

travelRouteSchema.index({ departureAt: 1, origin: 1, destination: 1 });

module.exports = mongoose.model('TravelRoute', travelRouteSchema);
