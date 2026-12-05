# QPIE

Event discovery site + BookMyShow-style ticket booking, in one Next.js 14 (App Router) app.
MongoDB for data, **Redis** for live seat locks / cache / rate limits, **BullMQ** for background jobs,
Razorpay for payments, JWT auth with roles, GSAP for animation.

## Setup

```bash
npm install
docker compose up -d redis          # local Redis (or any Redis, e.g. Redis Cloud free tier)
cp .env.local.example .env.local    # fill in the keys listed below
npm run seed                        # creates your admin account + sample shows
npm run dev
```

Sign in at `/login` with the `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` you set, then open `/admin`.

> Upstash free tier is **not** a good fit for BullMQ (its command limit runs out fast). Use local Docker Redis or Redis Cloud.

## Env vars

Required:

| Key | Where to get it |
|---|---|
| `MONGODB_URI` | MongoDB Atlas -> Connect -> Drivers (free M0 tier) |
| `REDIS_URL` | `redis://:qpiepass@127.0.0.1:6380` for the bundled `docker-compose.yml` |
| `JWT_SECRET` | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay Dashboard -> Settings -> API Keys (test mode) |
| `RAZORPAY_WEBHOOK_SECRET` | You choose it; same value goes in the Razorpay webhook settings |
| `SEED_ADMIN_NAME` / `_EMAIL` / `_PASSWORD` | Your choice, only read by `npm run seed` |

Optional features (each one hides itself or falls back if the key is missing):

| Key | Feature |
|---|---|
| `SMTP_USER` / `SMTP_PASS` (+ `SMTP_HOST`, `SMTP_PORT`, `MAIL_FROM`) | OTP / reset-password / ticket / refund emails (Gmail app password works) |
| `GOOGLE_CLIENT_ID` + `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | "Sign in with Google" (same ID in both) |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` (+ `CLOUDINARY_ROOT_FOLDER`) | Admin media library for posters and videos |
| `IMAGEKIT_PUBLIC_KEY` / `IMAGEKIT_PRIVATE_KEY` / `IMAGEKIT_URL_ENDPOINT` (+ `IMAGEKIT_ROOT_FOLDER`) | Talent Hunt photo and reel uploads (private files) |
| `GNEWS_API_KEY` (+ `NEWS_CACHE_SECONDS`) | Lucknow news section on home (gnews.io, 100 req/day free) |
| `ALLOWED_ORIGIN` | Origin allowed to call `/api/v1` from outside (read at **build** time) |

Tuning knobs (all have defaults): `SEAT_HOLD_SECONDS` (300), `WORKER_CONCURRENCY` (20), `MONGO_POOL_SIZE` (50),
`SSE_MAX_PER_IP` (30), `TRUST_PROXY_HOPS` (how many proxies sit in front of the app), `ENABLE_WORKER=false`
(run the queue worker elsewhere).

## Pages

| Route | Who | What |
|---|---|---|
| `/` | public | Cinematic home: hero, showreel, selected work, news, footer |
| `/events`, `/events/:id` | public | Browse shows by city, search with suggestions, show detail |
| `/bookshow` | public to browse, sign-in to pay | Pick city -> show -> seats (live seat map), hold and pay |
| `/bookings` | signed in | Your tickets (QR + PDF), cancel with refund |
| `/recent` | public | Recent-events archive |
| `/album`, `/about`, `/collab` | public | Photo album book, company story / team, collaboration page |
| `/talent` | public to read, verified sign-in to apply | Talent Hunt: details, 4 photos + 1 reel, entry fee via Razorpay |
| `/admin/talent` | admin | Talent applications: review, shortlist, CSV |
| `/login` | public | Email + password, Google, forgot / reset password, email OTP verification |
| `/admin` | admin | Create, edit, delete shows (city, seating, price, drafts) |
| `/admin/scan` | admin | QR check-in scanner (camera) |
| `/admin/analytics` | admin | Sales and booking analytics |
| `/admin/media` | admin | Cloudinary media library |
| `/admin/site` | admin | Edit site content / theme without touching code |

## API

Everything lives under `/api/v1` and returns JSON only. Auth works with an httpOnly cookie (web)
**or** an `Authorization: Bearer <token>` header (any other client).

| Area | Routes | Access |
|---|---|---|
| Auth | `POST auth/register`, `auth/login`, `auth/logout`, `auth/google`, `auth/forgot-password`, `auth/reset-password`; `GET auth/me` | public (`me` returns `{ user: null }` when signed out) |
| Email OTP | `POST auth/send-otp`, `auth/verify-email` | signed in |
| Events | `GET events` (`?recent=true`, `?city=`), `GET events/:id`, `GET events/suggestions`, `GET cities` | public |
| Events (admin) | `POST events`, `PUT / DELETE events/:id`, `GET events?all=true` (drafts too) | admin |
| Seats | `GET events/:id/seats` (layout + booked + held), `GET events/:id/stream` (SSE live updates) | public |
| Bookings | `GET bookings`, `POST bookings` (hold seats + Razorpay order), `POST bookings/verify`, `POST bookings/release` | signed in |
| Cancel / ticket | `GET / POST bookings/:id/cancel` (quote, then cancel), `GET bookings/:id/ticket` | signed in, own bookings only |
| Webhook | `POST webhooks/razorpay` | Razorpay (signature checked) |
| Admin | `admin/bookings`, `admin/bookings/export` (CSV), `admin/bookings/:id/refund`, `admin/scan`, `admin/analytics`, `admin/media`, `admin/media/sign`, `admin/media/:id`, `admin/site` | admin |
| Misc | `GET site`, `GET album`, `GET news`, `POST subscribe` | public |

## How a booking works

1. Browser posts `{ eventId, seatIds }` to `/api/v1/bookings`. The **server** reads the show's own
   `pricePerSeat` and computes the amount; the client never sends a price.
2. A Redis Lua script locks **all** requested seats atomically (all-or-nothing) for 5 minutes.
   If any seat is taken: `409` with `unavailable: ["B3"]` and the UI asks the user to pick another.
3. Razorpay order is created, `Booking(status=created)` saved, an `expire-hold` job is queued.
4. Razorpay Checkout opens; on success the browser posts the three Razorpay ids to `/api/v1/bookings/verify`.
5. Server recomputes `HMAC-SHA256(order_id|payment_id, KEY_SECRET)` and compares in constant time.
6. `confirmPayment()` atomically **claims** the booking, inserts `BookedSeat` rows (unique `(event, seatId)` index),
   marks it `paid`, issues the booking code, and emails the QR/PDF ticket. Verify and the webhook can both fire;
   the claim step makes it idempotent.
7. If the seat was lost anyway (Redis flush, late payment), the booking is `failed` and a **refund job** runs
   automatically with retries.

Seat map updates reach every open browser through SSE (with a 5 s polling fallback). Full design: [DOCUMENT.md](DOCUMENT.md).

## Cancellation and refunds

Users cancel from `/bookings`. Refund depends on time left before the show (`lib/refundPolicy.js`):

| Time before show | Refund |
|---|---|
| 48 h or more | 100% |
| 24 h to 48 h | 50% |
| under 24 h | cancellation closed |

Used (checked-in) tickets and already-started shows cannot be cancelled. Admins can also refund from the dashboard.

## Roles and sessions

One `User` model, `role` is `user` or `admin`. Register always creates a `user`; role is never read from the request body.
Admin comes from `npm run seed` or by flipping the field in Atlas.

- Every admin route calls `requireAdmin()` on the server. Hiding the `/admin` link is convenience, not protection.
- The role is re-read from the database on every request, so a demoted admin loses access immediately.
- Logout revokes the token (Redis `jti`); password reset / "log out everywhere" bumps `tokenVersion` and kills all older sessions.

## Rate limits

Login (per IP, per IP+email, per email), register, Google sign-in, forgot / reset password, OTP send / verify,
subscribe, booking holds (15 / min / user) and cancel (10 / min / user) are all limited through Redis.

## Scripts

| Command | What |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run seed` | Admin account + sample shows |
| `npm run test:concurrency` | 1000 users fight for one seat: exactly 1 wins (needs only Redis) |

## Deploy (single VM)

`bash deploy/setup.sh your.domain.com` sets up Node 20, PM2, Docker Redis, nginx and (with `CERT_EMAIL`) HTTPS in one go.
`bash deploy/update.sh` pulls, builds and reloads. SSE needs a long-running Node server (VM / Render / Railway), not serverless.
At the end the script prints the Razorpay webhook URL and secret to paste into the Razorpay dashboard.

## Before going live

- Add the Razorpay webhook (`payment.captured`) so a booking still confirms if the user closes the tab.
- Run one full booking in Razorpay **test mode** end to end (payment -> ticket email -> cancel -> refund).
- Set `ALLOWED_ORIGIN` before `next build` if a mobile app will call the API.
- Change the default `REDIS_PASSWORD` and set `TRUST_PROXY_HOPS` to match your proxy setup.
- Swap the Pexels stock URLs for your own licensed media.
