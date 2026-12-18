require('dotenv').config();
const mongoose = require('mongoose');
const TravelRoute = require('./models/TravelRoute');

async function seed() {
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(8, 0, 0, 0);

  const journeys = [
    { origin: 'Bengaluru', destination: 'Mysuru', departureAt: tomorrow, duration: '3h 15m', price: 450, availableSeats: 18, vehicle: 'AC Coach', driverName: 'Arun Kumar' },
    { origin: 'Bengaluru', destination: 'Chennai', departureAt: new Date(tomorrow.getTime() + 4 * 60 * 60 * 1000), duration: '6h 30m', price: 850, availableSeats: 24, vehicle: 'Sleeper Coach', driverName: 'S. Ramesh' },
    { origin: 'Mysuru', destination: 'Bengaluru', departureAt: new Date(tomorrow.getTime() + 12 * 60 * 60 * 1000), duration: '3h 15m', price: 450, availableSeats: 16, vehicle: 'AC Coach', driverName: 'Arun Kumar' }
  ];

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/drtravels');
  for (const journey of journeys) {
    await TravelRoute.updateOne(
      { origin: journey.origin, destination: journey.destination, departureAt: journey.departureAt },
      { $setOnInsert: journey },
      { upsert: true }
    );
  }
  console.log(`Seeded ${journeys.length} sample trips.`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Unable to seed trips.', error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
