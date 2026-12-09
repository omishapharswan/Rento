# Rento

**Rent the right ride, right where you are.** A vehicle rental marketplace that connects riders with verified local rental shops across India.

[![CI](https://github.com/omishapharswan/Rento/actions/workflows/ci.yml/badge.svg)](https://github.com/omishapharswan/Rento/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

<img src="docs/screenshots/hero.webp" alt="Rento landing page with the hero headline and a preview of vehicle listings" width="100%">

Riders compare scooters, motorbikes, cars and cycles from nearby shops, see the full price up front and request a booking in a few taps.
Shop owners onboard with a quick (demo) KYC, list their fleet and accept or decline requests from a dashboard.
Admins approve shops and follow the marketplace through live KPIs, charts, a user funnel and plain-language insights.

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Folder structure](#folder-structure)
- [Getting started](#getting-started)
- [Demo accounts and demo flow](#demo-accounts-and-demo-flow)
- [API overview](#api-overview)
- [Testing and CI](#testing-and-ci)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [License](#license)
- [Author](#author)

## Features

### Renter

- Browse vehicles with filters for type, city, price and availability, plus text search and sorting
- Vehicle detail page with the shop's location on a map, ratings and similar vehicles
- Booking flow: pick dates, see the price summary, verify ID once (demo code), request the booking
- My bookings with live status (Requested, Confirmed, Completed, Cancelled, Declined), cancel, test-mode payment and reviews after the ride
- Shop list with "near me" search and a map view

### Shop owner

- Guided onboarding: shop details, location and KYC fields, with an "Autofill demo data" button
- Fleet manager: add, edit and delete vehicles, upload photos, switch availability on and off
- Incoming requests: accept, decline, and mark rides completed
- Earnings overview (total, last 30 days, last 14 days chart) and a 14-day demand outlook

### Admin

- Overview with a Today / 7d / 30d / 90d range: total shops, users, bookings, ride success rate, cancellation rate and revenue, each compared with the previous period
- Charts for bookings over time, booking status, top shops, vehicle type split and a new-user funnel
- Shop approval queue (approve or suspend), a searchable bookings table and a recent activity feed
- Risk review of bookings flagged by an anomaly detector

### Smart features

| Feature | How it works |
|---------|--------------|
| Natural-language search | "scooter under 500 for 2 days in Delhi" becomes filters (type, max price, city, duration). Uses an LLM when `LLM_API_KEY` is set, otherwise a rule-based parser. |
| Admin AI insights | A 3-4 sentence summary of the dashboard numbers. LLM when configured, template summary otherwise. |
| Recommendations | Hybrid recommender: content similarity between vehicles blended with log-scaled booking popularity. |
| Shop ranking | Bayesian-average rating combined with review sentiment and cancellation reliability. |
| Demand forecast | Gradient boosting model trained on synthetic demand data, with a seasonal rule fallback. |
| Review sentiment | TF-IDF + logistic regression classifier scores every review. |
| Fraud signals | Isolation Forest flags unusual bookings for admin review. |
| Pricing | Rule-based: hourly or daily rate, whichever is cheaper for the chosen duration. |

All model calls run on the backend. The ML training data is synthetic.

## Screenshots

| Landing | Login |
|---------|-------|
| <img src="docs/screenshots/landing.webp" alt="Landing page features and how-it-works sections" width="100%"> | <img src="docs/screenshots/login.webp" alt="Login page with one-tap demo account buttons" width="100%"> |

| Renter browse | Booking |
|---------------|---------|
| <img src="docs/screenshots/renter-browse.webp" alt="Vehicle browser with smart search, filters and recommendations" width="100%"> | <img src="docs/screenshots/booking.webp" alt="Vehicle detail page with the booking panel and price summary" width="100%"> |

| Owner dashboard | Admin dashboard |
|-----------------|-----------------|
| <img src="docs/screenshots/owner-dashboard.webp" alt="Shop owner dashboard with earnings, demand outlook and incoming requests" width="100%"> | <img src="docs/screenshots/admin-dashboard.webp" alt="Admin overview with KPI cards, AI insights and charts" width="100%"> |

| Mobile landing (390 px) | Mobile admin (390 px) |
|-------------------------|-----------------------|
| <img src="docs/screenshots/mobile-landing.webp" alt="Landing page on a 390 px wide screen" width="100%"> | <img src="docs/screenshots/mobile-admin.webp" alt="Admin overview on a 390 px wide screen with bottom tab navigation" width="100%"> |

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, TanStack Query, Framer Motion, Recharts, Leaflet, Sonner |
| Backend | FastAPI, SQLAlchemy 2, GeoAlchemy2, Pydantic v2, JWT (python-jose), bcrypt |
| Database | Supabase Postgres with PostGIS; a btree_gist exclusion constraint prevents double bookings |
| Storage | Supabase Storage (`vehicle-images` public, `kyc-docs` private), accessed only by the backend |
| ML | scikit-learn, pandas, NumPy, joblib |
| AI (optional) | Any OpenAI-compatible chat completions API |
| Tooling | Supabase CLI migrations, pytest, ESLint, GitHub Actions, Render (API), Vercel (frontend) |

## Architecture

The browser only talks to the FastAPI backend. Supabase is reached from the server, never from the client, and the frontend bundle holds no database or storage keys.

```mermaid
flowchart LR
    B["Browser<br/>Next.js app"] -- "HTTPS + JWT" --> A["FastAPI backend"]
    A -- "SQLAlchemy" --> D[("Supabase Postgres<br/>PostGIS + RLS")]
    A -- "service role key" --> S[("Supabase Storage<br/>vehicle photos")]
    A --> M["scikit-learn models<br/>demand, sentiment, anomaly"]
    A -. "optional" .-> L["LLM API<br/>OpenAI-compatible"]
```

Authorization lives in the API (JWT with role checks for renter, shop owner and admin). Row Level Security is enabled on every table with no grants to the public `anon` and `authenticated` roles. Admin analytics run in SQL functions that check `is_admin()` themselves.

### Data model

```mermaid
erDiagram
    USERS ||--o{ SHOPS : owns
    USERS ||--o| KYC_VERIFICATIONS : "verifies with"
    USERS ||--o{ BOOKINGS : makes
    SHOPS ||--o{ VEHICLES : lists
    SHOPS ||--o{ BOOKINGS : receives
    VEHICLES ||--o{ BOOKINGS : "booked in"
    VEHICLES ||--o{ VEHICLE_IMAGES : has
    BOOKINGS ||--o{ PAYMENTS : "paid by"
    BOOKINGS ||--o| REVIEWS : "reviewed in"

    USERS {
        uuid id PK
        string email UK
        string full_name
        user_role role
        bool role_chosen
    }
    SHOPS {
        uuid id PK
        uuid owner_id FK
        string name
        string city
        geography location
        shop_status status
        string gst_number
    }
    VEHICLES {
        uuid id PK
        uuid shop_id FK
        string name
        vehicle_category category
        numeric price_per_hour
        numeric price_per_day
        bool is_available
    }
    BOOKINGS {
        uuid id PK
        uuid user_id FK
        uuid vehicle_id FK
        uuid shop_id FK
        timestamptz start_time
        timestamptz end_time
        numeric total_amount
        booking_status status
    }
    PAYMENTS {
        uuid id PK
        uuid booking_id FK
        numeric amount
        payment_status status
    }
    REVIEWS {
        uuid id PK
        uuid booking_id FK
        smallint rating
        string sentiment_label
    }
    KYC_VERIFICATIONS {
        uuid id PK
        uuid user_id FK
        kyc_status status
    }
    VEHICLE_IMAGES {
        uuid id PK
        uuid vehicle_id FK
        text image_url
    }
```

## Folder structure

```text
Rento/
├── backend/
│   ├── app/
│   │   ├── api/            # routers: auth, vehicles, bookings, owner, admin, ai, ...
│   │   ├── core/           # settings, database session, JWT and hashing
│   │   ├── ml/             # demand, sentiment and anomaly model wrappers
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic request and response models
│   │   └── services/       # pricing, ranking, recommender, storage, LLM, smart search
│   ├── tests/              # pytest suite
│   ├── seed_demo.py        # demo accounts and data
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/            # routes: (public), (app)/vehicles, owner, admin, ...
│   │   ├── components/     # ui, layout, landing, vehicles, booking, owner, admin
│   │   └── lib/            # API client, auth, React Query hooks, types
│   └── .env.example
├── supabase/migrations/    # schema, RLS, indexes, storage buckets, analytics functions
├── ml/                     # training scripts and synthetic data
├── docs/                   # deployment, Supabase setup, testing, API contract, screenshots
└── .github/workflows/      # CI
```

## Getting started

### Prerequisites

- Python 3.12 or newer
- Node.js 20 or newer
- A Supabase project and the [Supabase CLI](https://supabase.com/docs/guides/cli)

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then fill in the values (see the table below)
```

### 2. Database

Apply the three migrations in `supabase/migrations`, then load the demo data:

```bash
supabase db push --db-url "<your DATABASE_URL>"
python seed_demo.py
```

The seed script is safe to run again. It resets only the demo data and creates 10 shops, 40 vehicles and about 280 bookings spread over the last 90 days (the exact count varies slightly with the run date). Admin access is configured through ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env; the seed script creates it.

### 3. Run the backend

```bash
uvicorn app.main:app --reload --port 8000
```

The API is at http://localhost:8000, with interactive docs at http://localhost:8000/docs.

### 4. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

### Environment variables

Backend (`backend/.env`, template in [backend/.env.example](backend/.env.example)):

| Variable | Required | Example / placeholder | Purpose |
|----------|----------|-----------------------|---------|
| `DATABASE_URL` | Yes | `postgresql://postgres.your-project-ref:your-db-password@aws-0-region.pooler.supabase.com:5432/postgres` | Supabase session pooler connection string |
| `JWT_SECRET` | Yes | `change-me-to-a-long-random-string` | Signs login tokens |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | `720` | Session length |
| `FRONTEND_ORIGIN` | Yes | `http://localhost:3000` | Allowed CORS origins, comma-separated |
| `SUPABASE_URL` | Yes | `https://your-project-ref.supabase.co` | Storage for vehicle photos |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | `your-service-role-key` | Server-side storage access; never expose it to the browser |
| `ADMIN_EMAIL` | For seeding | `admin@example.com` | Admin account created by `seed_demo.py` |
| `ADMIN_PASSWORD` | For seeding | `change-me` | Admin account password |
| `LLM_API_KEY` | No | (empty) | Enables LLM smart search and insights; rule-based fallback without it |
| `LLM_BASE_URL` | No | `https://api.openai.com/v1` | Any OpenAI-compatible endpoint |
| `LLM_MODEL` | No | `gpt-4o-mini` | Model name |
| `RAZORPAY_KEY_ID` | No | (empty) | Razorpay test key; demo-mode payments without it |
| `RAZORPAY_KEY_SECRET` | No | (empty) | Razorpay test secret |

Frontend (`frontend/.env.local`, template in [frontend/.env.example](frontend/.env.example)):

| Variable | Required | Example | Purpose |
|----------|----------|---------|---------|
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:8000` | Base URL of the FastAPI backend |

Never commit `.env` files.

## Demo accounts and demo flow

| Role | Email | Password |
|------|-------|----------|
| Renter | `demo.renter@rento.demo` | `Demo@12345` |
| Shop owner | `demo.shop@rento.demo` | `Demo@12345` |

The login page has one-tap buttons for both accounts. Admin access is configured through ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env; the seed script creates it. Anyone can also sign up and choose "rent a vehicle" or "connect my shop".

KYC and payments are demo-only: no real documents or money are involved. New renters verify their ID with the code `123456`.

**Try the full loop in five steps:**

1. Log in as the **demo renter** and type `scooter under 500 for 2 days in Delhi` into Smart search.
2. Open a vehicle from **Demo Wheels Delhi**, pick dates and click **Request booking**.
3. Log out, log in as the **demo shop owner** and accept the request under **Incoming requests**.
4. Switch back to the renter: the booking now shows **Confirmed** under **Bookings**, with a **Pay (test)** button.
5. Log in as the admin, set the range to **Today** and watch the booking and success-rate numbers update. Approve the pending shop under **Shops**.

## API overview

| Area | Endpoints | Access |
|------|-----------|--------|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/role` | Public / signed in |
| Vehicles | `GET /vehicles`, `GET /vehicles/{id}`, `GET /vehicles/cities`, `PATCH` and `DELETE /vehicles/{id}`, `POST /vehicles/upload-image` | Public read, owner write |
| Shops | `GET /shops`, `GET /shops/{id}`, `POST /shops`, `GET /ranking/shops` | Public read, owner create |
| Bookings | `POST /bookings`, `GET /bookings/me`, `POST /bookings/{id}/cancel`, `POST /bookings/{id}/decision` | Renter / owner |
| Owner | `GET /owner/shops`, `POST /owner/vehicles`, `GET /owner/bookings`, `GET /owner/stats` | Owner |
| KYC and payments | `GET /kyc/status`, `POST /kyc/start`, `POST /kyc/confirm`, `POST /payments/order`, `POST /payments/verify` | Renter (demo mode) |
| Reviews | `POST /reviews`, `GET /reviews/shop/{id}` | Renter / public |
| Recommendations and forecast | `GET /recommendations/popular`, `/similar/{id}`, `/for-me`, `GET /forecast/demand`, `GET /forecast/shop/{id}` | Public / signed in |
| AI | `POST /ai/smart-search` | Signed in |
| Admin | `GET /admin/dashboard`, `/activity`, `/insights`, `/shops`, `/bookings`, `/suspicious-bookings`, `PATCH /admin/shops/{id}/status` | Admin |

Request fields for every endpoint are listed in [docs/API_CONTRACT.txt](docs/API_CONTRACT.txt). With the backend running, the interactive Swagger UI is at http://localhost:8000/docs.

## Testing and CI

```bash
cd backend
python -m pytest tests -q
```

The backend suite has 101 passing tests covering pricing, ranking, recommendations, smart search, ML models, schemas and API flows. The database smoke tests run only when `DATABASE_URL` is set and clean up after themselves.

```bash
cd frontend
npm run lint
npm run typecheck
npm run build
```

[GitHub Actions](.github/workflows/ci.yml) runs on every push to `main` and on pull requests: the backend job installs dependencies, runs pytest and checks that the app imports; the frontend job runs `npm ci` and a TypeScript check.

The UI was checked for layout issues and console errors at widths from 320 px to 1440 px in headless Chrome. It has not been tested on physical devices.

More detail: [docs/TESTING.md](docs/TESTING.md).

## Deployment

- Backend on Render (blueprint in [render.yaml](render.yaml)), frontend on Vercel, database and storage on Supabase.
- Step-by-step guide: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- Database setup: [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md)

## Roadmap

- [ ] Live payments through Razorpay with refunds for cancellations
- [ ] Real identity verification through a licensed KYC provider
- [ ] Email and SMS notifications for booking status changes
- [ ] Availability calendar and multiple photos per vehicle

## License

Released under the [MIT License](LICENSE).

## Author

**omishapharswan** · [github.com/omishapharswan](https://github.com/omishapharswan)
