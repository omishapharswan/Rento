# Supabase setup

1. Create a project (region Mumbai) and save the database password.
2. Connect > Session pooler: copy the URI (port 5432). This is `DATABASE_URL`.
3. Apply the schema: `supabase db push --db-url "<DATABASE_URL>"` (runs everything in `supabase/migrations`).
4. Project Settings > API: copy the project URL and the service role key into `backend/.env` as `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server only).
5. Put your admin login in `backend/.env` as `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then seed demo data: `cd backend && python seed_demo.py`. It creates or repairs the admin account and the demo accounts.
6. Optional check: `python check_schema.py` writes `docs/DB_ACTUAL_SCHEMA.txt`.

What the migrations create: tables with RLS enabled (no public grants), indexes on foreign keys, status and created_at, `is_admin()`, the `admin_dashboard` and `admin_activity` analytics functions, and the `vehicle-images` (public) and `kyc-docs` (private) storage buckets.
