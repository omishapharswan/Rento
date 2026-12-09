# File Index

## Root
- README.md: overview, demo accounts, how to run, AI key setup
- REQUIREMENTS.md, PROJECT_NOTES.md, DEVELOPMENT_LOG.md: feature tracking, decisions, work log
- render.yaml: Render blueprint for the API
- .gitignore: secrets, build output and local tooling stay out of Git

## supabase/
- config.toml: Supabase CLI project config
- migrations/20261201000000_baseline.sql: tables, enums, PostGIS, double-booking exclusion constraint, payments columns
- migrations/20261209000000_marketplace_upgrade.sql: shop status and KYC fields, vehicle photos and location, role_chosen, indexes, RLS on every table, is_admin(), admin_dashboard / admin_activity functions, storage buckets
- migrations/20261209010000_dashboard_window_bounds.sql: every dashboard aggregate uses the same time window

## backend/
- app/main.py: FastAPI app, CORS, routers, /health
- app/core/: config (env settings), database (engine/session), security (bcrypt + JWT)
- app/models/: SQLAlchemy models (user, shop + vehicle, booking, kyc, payment, review)
- app/schemas/: Pydantic request/response models (camelCase JSON)
- app/api/auth.py: register, login, me, role choice
- app/api/shops.py, vehicles.py: public browsing, search and filters, owner vehicle CRUD, photo upload
- app/api/bookings.py: create, cancel, owner accept / decline / complete
- app/api/owner.py: owner shop, bookings and earnings stats
- app/api/admin.py: dashboard, activity, insights, shop approval, bookings, suspicious bookings
- app/api/ai.py: smart search endpoint
- app/api/kyc.py, payments.py, reviews.py, recommendations.py, ranking.py, forecast.py: supporting features
- app/services/: pricing, ranking, recommender, KYC provider, storage (Supabase), llm client, smart_search parser, insights summary, cache, cities
- app/ml/: anomaly, demand and sentiment models
- seed_demo.py: idempotent demo data (accounts, shops, vehicles, 90 days of bookings, payments, reviews)
- check_db.py, check_schema.py, dump_contract.py, cleanup_smoke_data.py: maintenance scripts
- tests/: pytest suite (unit, API and DB smoke tests)
- .env.example: backend env template

## frontend/
- src/app/(public)/: landing page, login, signup
- src/app/welcome/, onboarding/shop/: role choice and shop onboarding
- src/app/(app)/vehicles, shops, bookings, kyc: renter pages
- src/app/(app)/owner/: owner overview, fleet manager, bookings
- src/app/(app)/admin/: analytics overview, shops, bookings, risk review
- src/app/layout.tsx, providers.tsx, error.tsx, global-error.tsx, not-found.tsx: app shell, React Query, toasts, error pages
- src/components/ui/: buttons, fields, modal, badges, skeletons, toggle, counters
- src/components/layout/: app shell (sidebar, top bar, mobile tabs), public navbar, range picker
- src/components/landing, vehicles, booking, owner, admin: feature components and charts
- src/lib/: api client, auth context, React Query hooks, types, formatters, demo constants
- .env.example: NEXT_PUBLIC_API_URL template

## docs/, ml/, scripts/
- docs/: deployment, Supabase setup, testing, ML report, API contract and DB schema dumps
- ml/: training scripts and synthetic datasets
- scripts/: setup_db.ps1, run_smoke.ps1, train_all.py, write_env.py
