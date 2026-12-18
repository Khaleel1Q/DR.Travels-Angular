# Dr. Travels Frontend

Angular 21 standalone application for trip search, account access, seat booking, booking history, and driver trip publishing.

Run `npm install` and then `npm start` from this directory. The development server is available at `http://localhost:4200` and proxies `/api` requests to the backend on port 3000.

Production builds use the API at `https://dr-travels-be.onrender.com/api`; development builds continue to use the local proxy.

## Component layout

- `src/app/app.component.*` — application shell and feature navigation
- `src/app/components/` — shared site header and footer
- `src/app/features/` — trip search, authentication, bookings, and trip publishing

Run `npm run build` to create the production bundle, or `npx ng test --watch=false --browsers=ChromeHeadless` to run the component tests.
