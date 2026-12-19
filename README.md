# Lustre & Co. · Cleaning services

Lustre & Co. lets visitors request a home or workplace clean. They choose one of six services, select a date and arrival time, and send their contact details. The team follows up to confirm the booking.

The site uses React, TypeScript, TanStack Start and Tailwind CSS. A server function saves booking requests to Supabase.

## Run locally

Use Node.js 22 (22.12 or later in the 22.x series) and Bun. The repository includes a Bun lockfile.

```sh
git clone https://github.com/mlandodev/luxeclean-3d.git
cd luxeclean-3d
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by Vite.

## Test a booking

Use a development Supabase project with the `bookings` table configured. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the server environment before starting the dev server. Keep the values out of Git.

1. Pick a service and a property type. The form should offer dates starting tomorrow in your local time.
2. Select an arrival time and enter fictional contact details.
3. Submit the form and check that the confirmation shows the selected service, date and time.

## Where to make changes

| File | Purpose |
| --- | --- |
| [Home page](src/routes/index.tsx) | Service descriptions and page layout |
| [Booking form](src/components/site/BookingForm.tsx) | Form fields, feedback and confirmation |
| [Booking rules](src/lib/booking.ts) | Service names, arrival times, date helpers and validation schema |
| [Server function](src/lib/booking.functions.ts) | Validates the request before saving |
| [Database access](src/lib/booking.server.ts) | Maps form fields to columns in the bookings table |

## Check a change

```sh
bun run lint
bun run test
bun run build
```

Changes merged into `main` sync to the [Lovable editor](https://lovable.dev/projects/d966109d-aad0-5fd3-aaad-e4136fde458f). See [AGENTS.md](AGENTS.md) for the project rules.
