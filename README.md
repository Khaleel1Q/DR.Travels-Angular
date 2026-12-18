# Dr. Travels

Dr. Travels is a MEAN application: an Angular frontend, an Express REST API, and MongoDB through Mongoose. It replaces the original PHP/MySQL pages with responsive trip search, customer/driver accounts, seat booking, and booking history.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running locally, or a MongoDB connection URI

## Run locally

1. Configure and start MongoDB.
2. In PowerShell, create the API environment file and install the API dependencies:

   ```powershell
   Copy-Item Backend\.env.example Backend\.env
   # Edit Backend\.env and replace JWT_SECRET with a long random value.
   npm install --prefix Backend
   ```

3. Add sample trips to the local database:

   ```powershell
   npm run seed --prefix Backend
   ```

4. Start the API in one terminal:

   ```powershell
   npm start --prefix Backend
   ```

5. Install and start the Angular frontend in another terminal:

   ```powershell
   npm install --prefix Frontend
   npm start --prefix Frontend
   ```

Open `http://localhost:4200`. The Angular development server proxies `/api` requests to `http://localhost:3000`.

## API

- `GET /api/health` — API readiness
- `GET /api/routes?from=&to=&date=` — search future trips
- `POST /api/routes` — publish a trip as a signed-in driver or admin
- `POST /api/auth/register` — create a customer or driver account
- `POST /api/auth/login` — sign in
- `POST /api/bookings` — reserve 1–6 seats (Bearer token required)
- `GET /api/bookings/mine` — current user's bookings (Bearer token required)
- `GET /api/bookings` — list upcoming bookings for admins
- `DELETE /api/bookings/:bookingId` — cancel an upcoming booking (owner or admin)

Set `MONGODB_URI`, `JWT_SECRET`, `PORT`, and `CLIENT_URL` in `Backend/.env` to configure the API. Sample trips are optional and can be added with `npm run seed --prefix Backend`.

## Admin accounts and booking cancellations

Admin is not an option in public signup. First create an ordinary account, then promote it directly in MongoDB:

```powershell
mongosh "mongodb://127.0.0.1:27017/drtravels" --eval 'db.users.updateOne({email: "admin@example.com"}, { $set: { role: "admin" } })'
```

Replace the email and MongoDB URI as needed. Sign out and back in after promotion. Admins can publish trips and manage any upcoming booking; customers can cancel only their own upcoming bookings. Cancelling restores the seats to the trip. The app does not currently process payments or refunds.

On startup, the API marks older bookings with no status field as confirmed so they can be managed and cancelled normally.

## Project layout

- `Frontend/` — Angular standalone application with shared header/footer and feature components for search, auth, bookings, and publishing
- `Backend/src/models/` — Mongoose user, route, and booking schemas
- `Backend/src/routes/` — Express authentication, route search, and booking endpoints
