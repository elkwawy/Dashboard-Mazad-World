# Mazad World — Admin Dashboard

Admin dashboard for the Mazad World backend (React 18 + Vite 5 + Ant Design 5 + Tailwind + React Query). It talks to the Laravel API through the `VITE_API_URL` base URL and expects the backend envelope `{success, message, data, meta}`.

## Run

```bash
npm install
npm run dev        # development server (defaults to http://127.0.0.1:8000/api)
npm run build      # production build — requires VITE_API_URL (see below)
npm run preview    # serve the production build
```

## Building for production / staging (M21)

The production build **fails** if `VITE_API_URL` is not set, so a build can never silently point at `http://127.0.0.1:8000/api` (localhost) by accident. Pass it explicitly or put it in a `.env` file:

```bash
# Option 1 — inline (one-off build):
VITE_API_URL=https://api.example.com/api npm run build

# Option 2 — .env file (copy the example first):
cp .env.example .env   # then edit VITE_API_URL inside it
npm run build
```

`.env.example` documents the variable. `npm run dev` keeps the localhost default, so no `.env` is needed for local development.

## Login

Only staff accounts (`admin` / `super_admin`) can sign in. The first `super_admin` is created on the backend with `php artisan user:promote owner@email`. Users and Settings pages are `super_admin`-only.

## Notes

- The login session cookie lives 7 days when "Remember me" is checked, otherwise it is a session cookie (closed when the browser closes). The backend token itself lives 7 days.
- The dashboard never sends `current_price` when creating an auction, and starting price / end time / reserve price are frozen in the edit form once an auction has bids.
- News images are plain URLs (the backend accepts `image` as a string, not a file upload), so the news form validates the URL instead of uploading a file.
