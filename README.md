# Apartment Backend

> API server for the Apartment Rental app (PayMongo integration)

**Quick Start**

- **Install dependencies:**

```bash
npm install
```

- **Create environment file:** copy `.env` and set real secrets.

```bash
cp .env .env.local
# edit .env.local and replace placeholders
```

- **Run in development (watch):**

```bash
npm run dev
```

- **Build for production:**

```bash
npm run build
npm run start
```

**Required environment variables**

The app requires the following environment variables (see [src/config/env.ts](src/config/env.ts#L1-L40)):

- `PAYMONGO_SECRET_KEY` (required)
- `PAYMONGO_WEBHOOK_SECRET` (required)
- `PORT` (optional, default: 3000)
- `NODE_ENV` (optional, default: development)
- `PAYMENT_SUCCESS_URL`, `PAYMENT_CANCEL_URL`, `WEBHOOK_TOLERANCE_SECONDS` (optional)

Example `.env` (do not commit secrets):

```env
PAYMONGO_SECRET_KEY=sk_test_...
PAYMONGO_WEBHOOK_SECRET=whsec_...
PORT=3000
NODE_ENV=development
PAYMENT_SUCCESS_URL=apartmentapp://payment-success
PAYMENT_CANCEL_URL=apartmentapp://payment-failed
WEBHOOK_TOLERANCE_SECONDS=300
```

**Notes**

- The dev script uses `tsx watch src/server.ts` (hot reload).
- TypeScript build output goes to `dist/` with entry `dist/server.js` (see [package.json](package.json)).
- If PowerShell blocks script execution, run the commands in Git Bash/WSL or allow scripts for the current user:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

**Files of interest**

- App entry: [src/server.ts](src/server.ts#L1-L20)
- App factory: [src/app.ts](src/app.ts#L1-L50)
- Env config: [src/config/env.ts](src/config/env.ts#L1-L40)

**Prisma / Database**

This project includes a Prisma schema at `prisma/schema.prisma` (SQLite by default). To initialize the database and generate the Prisma client run:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

After that the generated client is available to the app and a local SQLite file (`prisma/dev.db`) will be created.

To populate the DB with realistic test data for UI/workflow testing run:

```bash
npm run seed
```

The seed creates:
- Confirmed tenant: `alice@example.com`
- Unconfirmed user: `bob@example.com`
- Owner: `owner@example.com`
- Apartments: `Studio in Makati`, `2BR Loft in BGC`, `3BR House in Quezon City`
- Bookings: pending payment, confirmed, and cancelled examples
- Payment logs: completed GCash payment and pending checkout session

This data is intended for UI testing (filters, booking/payment flows, user states).

**Apartment endpoints**

- `GET /api/apartments` — list apartments with optional filters:
	- `city` — partial match
	- `minPrice` / `maxPrice` — amounts in PHP (decimals allowed)
	- `minBedrooms` / `maxBedrooms`
	- `page` / `size` for pagination
- `GET /api/apartments/:id` — get apartment by id
- `POST /api/apartments` — create apartment
- `POST /api/apartments/:id/pay` — quick GCash payment simulation for a confirmed user (body: `{ userId, amount }`)

**Front-end UI (manual test)**

A minimal single-file UI is available for manual testing at `/ui` (served from `public/`). It includes:
- Apartment list and details
- A booking stage tracker shown at the top (Select → Details → Confirm → Payment → Success)
- A booking form and a simulated GCash payment flow that calls `POST /api/apartments/:id/pay`

Open `http://localhost:3000/ui/` in your browser to try the flow. Use the seeded `alice@example.com` user id when prompted.


---

If you want, I can run `npm install` and start the dev server here (your PowerShell may require allowing scripts), or update this README with additional platform-specific tips.