# Rento

A vehicle rental marketplace for India. Riders find and book scooters, motorbikes, cars and cycles from verified local shops; shop owners list their fleet and manage requests; admins approve shops and watch marketplace analytics.

**Stack:** Next.js 15 (App Router, Tailwind 4, React Query, Framer Motion, Recharts) · FastAPI + SQLAlchemy · Supabase Postgres (PostGIS) and Storage · scikit-learn models for demand, ranking, sentiment and fraud.

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Renter | demo.renter@rento.demo | Demo@12345 |
| Shop owner | demo.shop@rento.demo | Demo@12345 |

The login page has one-tap buttons for both. Anyone can also sign up and pick "rent a vehicle" or "connect my shop". Payments and ID checks run in test mode; no real documents or money are needed. The admin portal (`/admin`) is available to accounts with the admin role.

## Run locally

Requirements: Python 3.12+, Node 20+, a Supabase project.

```bash
# 1. Backend
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # fill in DATABASE_URL, JWT_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
uvicorn app.main:app --reload --port 8000

# 2. Database (once): apply migrations, then seed demo data
supabase db push --db-url "<your DATABASE_URL>"
python seed_demo.py         # idempotent: safe to run again

# 3. Frontend
cd ../frontend
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev                 # http://localhost:3000
```

Checks: `npm run lint`, `npm run typecheck`, `npm run build` in `frontend/`, and `python -m pytest -q` in `backend/`.

## AI features (optional key)

Two small features use a language model: **Smart search** for renters ("scooter under 500 for 2 days in Delhi" becomes filters) and **AI insights** on the admin dashboard.

The model is only called from the backend. Set these in `backend/.env` (or the Render dashboard):

```
LLM_API_KEY=your-key
LLM_BASE_URL=https://api.openai.com/v1   # any OpenAI-compatible endpoint
LLM_MODEL=gpt-4o-mini
```

Without a key, or if the call fails, both features fall back to a built-in rule-based parser and summary, so the app works fully offline.

## Project layout

```
frontend/              Next.js app (src/app routes, src/components, src/lib)
backend/app/           FastAPI: api/ routers, models/, schemas/, services/, ml/
backend/seed_demo.py   Demo accounts, 10 shops, 40 vehicles, ~280 bookings over 90 days
supabase/migrations/   Database schema, RLS, indexes, storage buckets, admin analytics functions
ml/                    Training scripts and synthetic data
docs/                  Deployment, Supabase setup, testing, ML report
```

## Security notes

- Authorization lives in the API (JWT with role checks). Row Level Security is enabled on every table with no grants to the public `anon`/`authenticated` roles, so the database is not reachable from the browser.
- Admin analytics run in SQL functions that check `is_admin()` themselves.
- Vehicle photos go to a public `vehicle-images` bucket through the API; `kyc-docs` is private. The service role key stays on the server.
- Never commit `.env` files. Use the `.env.example` files as templates.
