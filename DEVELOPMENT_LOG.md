# Development Log

## Done
- Phase 1 to 3: analysis, stack, folder structure, GitHub connected
- Phase 4: database schema written (backend/schema.sql)
- Phase 5: frontend scaffolded (Next.js, Leaflet, Axios)
- Phase 6: backend skeleton (FastAPI, config, database, /health)

## Pending
- Run schema.sql on Supabase
- Phase 6: auth, shops, vehicles, bookings APIs
- Phase 5: frontend pages
- Frontend home page, shop card, API client, types, mock data
- Auth code written (register, login, me, role guard); not tested until Supabase DB is connected
- Shops and vehicles API written (not tested until Supabase is connected)
- Frontend shop detail page, Leaflet map, API client updated (Book button not wired yet)
- Bookings API written (double-booking blocked by DB constraint, needs Supabase to test); pricing unit tests added
- Professional UI pass: navbar, footer, hero, filters, geolocation, redesigned cards
- Frontend auth (login, register, session context), auth-aware navbar, My Bookings page; not tested end-to-end until Supabase is connected
- Booking flow (modal) and owner dashboard written; not tested end-to-end until Supabase is connected
- Owner shop registration and vehicle management written; not tested end-to-end until Supabase is connected
- Reviews API with sentiment analysis written; review column types assumed to match schema.sql, verify after Supabase setup
- Synthetic review data and sentiment model training; review form and list UI (not tested end-to-end until Supabase is connected)
- KYC sandbox (mock provider, API, booking gate, verify page) written; kyc_verifications columns assumed, verify against schema.sql
- Razorpay test-mode payments written (order, signature verify, Pay button); payments columns and payment_status labels assumed, verify against schema.sql; not tested until Supabase and test keys are set
- Shop ranking service and API, synthetic booking data, Isolation Forest suspicious-booking detector and admin endpoint written; DB-backed endpoints not tested until Supabase is connected
- Hybrid recommender (fixed-weight content similarity + popularity, no trained model) with API and home page section written; DB-backed endpoints not tested until Supabase is connected
- Demand forecasting (synthetic data, Gradient Boosting, rules fallback), forecast API and owner dashboard chart written; /forecast/shop needs a database, not tested until Supabase is connected
- Admin risk review page, schema tests, CI workflow, Render blueprint, ML report and deployment guide written; fixed demo owner email and pinned userBookings24h alias; CI and Render config not yet run

## 2026-12-03
- Added Supabase setup tooling (env writer, schema check, setup runner). Database run not yet confirmed.

## 2026-12-03
- Supabase connected, schema check passed, 3 demo shops seeded.
- Added database smoke test (result not yet confirmed).

## 2026-12-03
- Fixed KYC, payment and review model mismatches (test result not yet confirmed).

## 2026-12-09
- Schema moved to supabase/migrations (baseline, marketplace upgrade, dashboard window fix); RLS on all tables, admin analytics as SQL functions, storage buckets.
- Shop approval flow (pending / approved / suspended), role choice after signup, shop onboarding with demo autofill.
- Frontend rebuilt: landing page, auth with demo logins, renter, owner and admin portals, React Query caching, skeletons, toasts, mobile tab bar.
- Smart search and admin insights with an optional LLM key and rule-based fallback.
- Demo seed: 10 shops, 40 vehicles, ~280 bookings over 90 days. Lint, typecheck, build and 102 backend tests pass.
