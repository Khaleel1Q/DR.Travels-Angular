require('dotenv').config();
const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const Booking = require('./models/Booking');
const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/bookings');
const travelRoutes = require('./routes/routes');

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing. Create Backend/.env from Backend/.env.example and set it to a long random secret.');
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:4200' }));
app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/routes', travelRoutes);
app.use('/api/bookings', bookingRoutes);

app.use((req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) {
    return next(error);
  }
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/drtravels');
  const migration = await Booking.updateMany(
    { $or: [{ status: { $exists: false } }, { status: null }] },
    { $set: { status: 'confirmed' } }
  );
  if (migration.modifiedCount > 0) {
    console.log(`Marked ${migration.modifiedCount} existing bookings as confirmed.`);
  }
  app.listen(port, () => console.log(`Dr. Travels API listening on port ${port}`));
}

startServer().catch((error) => {
  console.error('Unable to start the API.', error);
  mongoose.disconnect().finally(() => {
    process.exitCode = 1;
  });
});
