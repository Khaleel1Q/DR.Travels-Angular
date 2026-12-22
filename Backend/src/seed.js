require('dotenv').config();
const mongoose = require('mongoose');
const City = require('./models/City');
const TravelRoute = require('./models/TravelRoute');

const sampleCities = [
  'Bengaluru',
  'Mysuru',
  'Chennai',
  'Coimbatore',
  'Madurai',
  'Mangaluru',
  'Hubballi',
  'Belagavi',
  'Hassan',
  'Salem',
  'Vellore',
  'Tirupati'
];

function createSampleTrips() {
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(8, 0, 0, 0);

  return [
    {
      origin: 'Bengaluru',
      destination: 'Mysuru',
      departureAt: tomorrow,
      duration: '3h 15m',
      price: 450,
      availableSeats: 18,
      vehicle: 'AC Coach',
      driverName: 'Arun Kumar'
    },
    {
      origin: 'Bengaluru',
      destination: 'Chennai',
      departureAt: new Date(tomorrow.getTime() + 4 * 60 * 60 * 1000),
      duration: '6h 30m',
      price: 850,
      availableSeats: 24,
      vehicle: 'Sleeper Coach',
      driverName: 'S. Ramesh'
    },
    {
      origin: 'Mysuru',
      destination: 'Bengaluru',
      departureAt: new Date(tomorrow.getTime() + 12 * 60 * 60 * 1000),
      duration: '3h 15m',
      price: 450,
      availableSeats: 16,
      vehicle: 'AC Coach',
      driverName: 'Arun Kumar'
    }
  ];
}

async function seedCities() {
  for (const cityName of sampleCities) {
    await City.updateOne(
      { name: cityName },
      { $setOnInsert: { name: cityName } },
      { upsert: true }
    );
  }
}

async function seedTrips(trips) {
  for (const trip of trips) {
    await TravelRoute.updateOne(
      { origin: trip.origin, destination: trip.destination, departureAt: trip.departureAt },
      { $setOnInsert: trip },
      { upsert: true }
    );
  }
}

async function seed() {
  const sampleTrips = createSampleTrips();

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/drtravels');
  try {
    await seedCities();
    await seedTrips(sampleTrips);
    console.log(`Seeded ${sampleCities.length} cities and ${sampleTrips.length} sample trips.`);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch(async (error) => {
  console.error('Unable to seed cities and trips.', error);
  process.exitCode = 1;
});
