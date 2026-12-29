# Openslot

Openslot lets you share a link so people can book 30 minutes with you. Guests only need a name and email address.

The frontend uses React, TypeScript, Vite and Tailwind CSS. The API runs on Node.js and Express, with MongoDB for storage.

## Local setup

Use Node.js 22.12 or newer, or Node.js 20.19+ on the 20.x line. Run these commands from the project root.

```sh
npm run setup
npm run dev
```

Setup installs both workspaces and creates `backend/.env` if it's missing. By default the API connects to `mongodb://127.0.0.1:27017/openslot`.

Make sure MongoDB is running before starting the app. You can use a local installation, run `docker compose up -d`, or set `MONGODB_URI` in `backend/.env` to an Atlas connection string that includes the database name.

Open [Openslot](http://localhost:5173). If the app can't connect, check [API health](http://localhost:4000/api/health) and the MongoDB connection string.

## Booking a slot

Create an account, log in and save a time range. Click **Generate link** and open the link in a private window to see what guests see.

![Host dashboard with saved availability and a booking link](docs/screenshots/dashboard.png)

Guests pick a date and time, enter their details and confirm the booking. They can go back and change their selection before confirming.

| Pick a time | Confirm the booking |
| --- | --- |
| ![Available times](docs/screenshots/booking.png) | ![Booking details](docs/screenshots/review.png) |

## How availability works

- The dashboard lists only the ranges saved since the last refresh. MongoDB keeps them, and existing links pick up new availability.
- Each host has one availability record per date. MongoDB checks for overlaps and adds the range in a single update.
- Bookings are separate for each link. If someone books 10:30 AM on one link, another link can still offer 10:30 AM. A unique index on `(linkId, startAt)` prevents two guests from booking the same slot on the same link.
- Times follow the host's time zone at registration. Guests see the same clock times without a time zone label.

## Tests

| Command | Checks |
| --- | --- |
| `npm test` | API and slot calculations |
| `npm run test:ui` | Production build and booking flow in Chrome |
| `npm run typecheck` | TypeScript in both workspaces |
| `npm run lint` | ESLint |

**Use a separate test database.** The API tests clear their collections before each test. They default to `openslot_test` on local MongoDB. Only set `TEST_MONGODB_URI` to a database you can safely empty.

The browser test needs local MongoDB on port 27017 and Chrome or Edge (`BROWSER_CHANNEL=msedge`). It creates and removes its own database. Set `UI_SCREENSHOTS=1` to refresh the screenshots.

## API

| Method | Path | Session | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | | Create an account |
| POST | `/api/auth/login` | | Log in |
| POST | `/api/auth/logout` | | Log out |
| GET | `/api/auth/me` | yes | Current user |
| POST | `/api/availability` | yes | Save a date with start and end time |
| POST | `/api/links` | yes | Generate a booking link |
| GET | `/api/public/links/:slug` | | Host name, time zone, dates with free slots |
| GET | `/api/public/links/:slug/slots?date=YYYY-MM-DD` | | Free slots for a date |
| POST | `/api/public/links/:slug/bookings` | | Book a slot |

## Deployment

Run `npm ci --include=dev` and `npm run build`, then start the server with `npm start`. Express serves the built frontend and API together.

Set `NODE_ENV=production`, `MONGODB_URI` and a private `JWT_SECRET` of at least 32 characters. Use HTTPS for session cookies. The server uses `PORT` if provided and defaults to 4000.
