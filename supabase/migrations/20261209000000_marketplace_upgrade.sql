-- Marketplace upgrade: role onboarding, shop approval + KYC fields, vehicle images,
-- booking timestamps, analytics RPCs, storage buckets, indexes and API lockdown.
--
-- Auth model: the FastAPI backend owns authentication (bcrypt + JWT) and connects as the
-- database owner. The Supabase Data API roles (anon, authenticated) get no table access at
-- all, so RLS is enabled everywhere as a deny-by-default safety net.

-- ---------------------------------------------------------------------------
-- Users: track whether the person has picked "rent" or "list my shop"
-- ---------------------------------------------------------------------------
ALTER TABLE users ADD COLUMN IF NOT EXISTS role_chosen BOOLEAN NOT NULL DEFAULT TRUE;

-- ---------------------------------------------------------------------------
-- Shops: approval workflow + demo KYC fields (only the last 4 digits of the ID are kept)
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE shop_status AS ENUM ('pending', 'approved', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE shops ADD COLUMN IF NOT EXISTS status shop_status NOT NULL DEFAULT 'pending';
ALTER TABLE shops ADD COLUMN IF NOT EXISTS owner_name VARCHAR(120);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS kyc_id_last4 VARCHAR(4);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS licence_number VARCHAR(40);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS gst_number VARCHAR(20);

UPDATE shops SET status = 'approved' WHERE is_verified AND status = 'pending';

-- ---------------------------------------------------------------------------
-- Vehicles: cover image and pickup location
-- ---------------------------------------------------------------------------
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS location VARCHAR(160);

-- ---------------------------------------------------------------------------
-- Bookings: updated_at so status changes show up in the activity feed
-- ---------------------------------------------------------------------------
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;
UPDATE bookings SET updated_at = created_at WHERE updated_at IS NULL;
ALTER TABLE bookings ALTER COLUMN updated_at SET DEFAULT now();
ALTER TABLE bookings ALTER COLUMN updated_at SET NOT NULL;

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS bookings_touch_updated_at ON bookings;
CREATE TRIGGER bookings_touch_updated_at BEFORE UPDATE ON bookings
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Indexes: foreign keys, status and created_at (analytics + paginated lists)
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_bookings_created ON bookings (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_shop_created ON bookings (shop_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_user_created ON bookings (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_created ON users (created_at);
CREATE INDEX IF NOT EXISTS idx_shops_status ON shops (status);
CREATE INDEX IF NOT EXISTS idx_shops_created ON shops (created_at);
CREATE INDEX IF NOT EXISTS idx_vehicles_available ON vehicles (is_available);
CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews (user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_created ON reviews (created_at);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments (status);

-- ---------------------------------------------------------------------------
-- Admin check + analytics RPCs (called by the backend, never by the browser)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin(p_user UUID) RETURNS BOOLEAN
LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM users WHERE id = p_user AND role = 'admin' AND is_active);
$$;

CREATE OR REPLACE FUNCTION public.admin_dashboard(p_actor UUID, p_range TEXT DEFAULT '30d')
RETURNS JSONB
LANGUAGE plpgsql STABLE SET search_path = public AS $$
DECLARE
  tz CONSTANT TEXT := 'Asia/Kolkata';
  v_now TIMESTAMPTZ := now();
  v_from TIMESTAMPTZ;
  v_prev_from TIMESTAMPTZ;
  v_prev_to TIMESTAMPTZ;
  v_bucket TEXT;
  v_step INTERVAL;
  result JSONB;
BEGIN
  IF NOT public.is_admin(p_actor) THEN
    RAISE EXCEPTION 'admin only' USING ERRCODE = '42501';
  END IF;

  IF p_range = 'today' THEN
    v_from := date_trunc('day', v_now AT TIME ZONE tz) AT TIME ZONE tz;
    v_prev_from := v_from - INTERVAL '1 day';
    v_bucket := 'hour';
    v_step := INTERVAL '1 hour';
  ELSE
    v_from := date_trunc('day', (v_now - CASE p_range
      WHEN '7d' THEN INTERVAL '6 days'
      WHEN '90d' THEN INTERVAL '89 days'
      ELSE INTERVAL '29 days' END) AT TIME ZONE tz) AT TIME ZONE tz;
    v_prev_from := v_from - (date_trunc('day', v_now AT TIME ZONE tz) AT TIME ZONE tz - v_from) - INTERVAL '1 day';
    v_bucket := 'day';
    v_step := INTERVAL '1 day';
  END IF;
  v_prev_to := v_now - (v_from - v_prev_from);

  WITH
  win AS (
    SELECT 'cur' AS w, v_from AS f, v_now AS t
    UNION ALL SELECT 'prev', v_prev_from, v_prev_to
  ),
  kpi AS (
    SELECT w.w,
      (SELECT count(*) FROM bookings b WHERE b.created_at >= w.f AND b.created_at < w.t) AS bookings,
      (SELECT count(*) FROM bookings b WHERE b.created_at >= w.f AND b.created_at < w.t
         AND b.status IN ('confirmed', 'completed')) AS success,
      (SELECT count(*) FROM bookings b WHERE b.created_at >= w.f AND b.created_at < w.t
         AND b.status = 'cancelled') AS cancelled,
      (SELECT coalesce(sum(total_amount), 0) FROM bookings b WHERE b.created_at >= w.f AND b.created_at < w.t
         AND b.status IN ('confirmed', 'completed')) AS revenue,
      (SELECT count(*) FROM users u WHERE u.created_at >= w.f AND u.created_at < w.t AND u.role <> 'admin') AS signups,
      (SELECT count(*) FROM shops s WHERE s.created_at >= w.f AND s.created_at < w.t) AS new_shops
    FROM win w
  ),
  buckets AS (
    SELECT g AS bucket
    FROM generate_series(date_trunc(v_bucket, v_from AT TIME ZONE tz),
                         date_trunc(v_bucket, v_now AT TIME ZONE tz), v_step) g
  ),
  b_agg AS (
    SELECT date_trunc(v_bucket, created_at AT TIME ZONE tz) AS bucket,
      count(*) AS bookings,
      count(*) FILTER (WHERE status IN ('confirmed', 'completed')) AS success,
      count(*) FILTER (WHERE status = 'cancelled') AS cancelled,
      coalesce(sum(total_amount) FILTER (WHERE status IN ('confirmed', 'completed')), 0) AS revenue
    FROM bookings WHERE created_at >= v_from GROUP BY 1
  ),
  u_agg AS (
    SELECT date_trunc(v_bucket, created_at AT TIME ZONE tz) AS bucket, count(*) AS signups
    FROM users WHERE created_at >= v_from AND role <> 'admin' GROUP BY 1
  ),
  s_agg AS (
    SELECT date_trunc(v_bucket, created_at AT TIME ZONE tz) AS bucket, count(*) AS new_shops
    FROM shops WHERE created_at >= v_from GROUP BY 1
  ),
  series AS (
    SELECT bk.bucket,
      coalesce(b.bookings, 0) AS bookings, coalesce(b.success, 0) AS success,
      coalesce(b.cancelled, 0) AS cancelled, coalesce(b.revenue, 0) AS revenue,
      coalesce(u.signups, 0) AS signups, coalesce(s.new_shops, 0) AS new_shops
    FROM buckets bk
    LEFT JOIN b_agg b USING (bucket)
    LEFT JOIN u_agg u USING (bucket)
    LEFT JOIN s_agg s USING (bucket)
  ),
  cohort AS (
    SELECT u.id, u.role_chosen FROM users u
    WHERE u.created_at >= v_from AND u.role <> 'admin'
  )
  SELECT jsonb_build_object(
    'range', p_range,
    'bucket', v_bucket,
    'from', v_from,
    'to', v_now,
    'current', (SELECT to_jsonb(k) - 'w' FROM kpi k WHERE w = 'cur'),
    'previous', (SELECT to_jsonb(k) - 'w' FROM kpi k WHERE w = 'prev'),
    'totals', jsonb_build_object(
      'shops', (SELECT count(*) FROM shops),
      'shops_approved', (SELECT count(*) FROM shops WHERE status = 'approved'),
      'shops_pending', (SELECT count(*) FROM shops WHERE status = 'pending'),
      'shops_suspended', (SELECT count(*) FROM shops WHERE status = 'suspended'),
      'users', (SELECT count(*) FROM users WHERE role <> 'admin'),
      'renters', (SELECT count(*) FROM users WHERE role = 'user'),
      'owners', (SELECT count(*) FROM users WHERE role = 'owner'),
      'vehicles', (SELECT count(*) FROM vehicles)
    ),
    'series', coalesce((SELECT jsonb_agg(jsonb_build_object(
        't', to_char(bucket, 'YYYY-MM-DD"T"HH24:MI'),
        'bookings', bookings, 'success', success, 'cancelled', cancelled,
        'revenue', revenue, 'signups', signups, 'new_shops', new_shops) ORDER BY bucket)
      FROM series), '[]'::jsonb),
    'status_split', coalesce((SELECT jsonb_agg(jsonb_build_object('status', status, 'count', n) ORDER BY n DESC)
      FROM (SELECT status::text AS status, count(*) AS n FROM bookings
            WHERE created_at >= v_from GROUP BY 1) x), '[]'::jsonb),
    'top_shops', coalesce((SELECT jsonb_agg(jsonb_build_object('name', name, 'bookings', n, 'revenue', rev) ORDER BY n DESC, rev DESC)
      FROM (SELECT s.name, count(*) AS n,
                   coalesce(sum(b.total_amount) FILTER (WHERE b.status IN ('confirmed', 'completed')), 0) AS rev
            FROM bookings b JOIN shops s ON s.id = b.shop_id
            WHERE b.created_at >= v_from GROUP BY s.id, s.name
            ORDER BY n DESC, rev DESC LIMIT 6) x), '[]'::jsonb),
    'vehicle_types', coalesce((SELECT jsonb_agg(jsonb_build_object('category', category, 'bookings', n) ORDER BY n DESC)
      FROM (SELECT v.category::text AS category, count(*) AS n
            FROM bookings b JOIN vehicles v ON v.id = b.vehicle_id
            WHERE b.created_at >= v_from GROUP BY 1) x), '[]'::jsonb),
    'funnel', jsonb_build_object(
      'signups', (SELECT count(*) FROM cohort),
      'role_chosen', (SELECT count(*) FROM cohort WHERE role_chosen),
      'requested', (SELECT count(DISTINCT c.id) FROM cohort c JOIN bookings b ON b.user_id = c.id),
      'confirmed', (SELECT count(DISTINCT c.id) FROM cohort c JOIN bookings b ON b.user_id = c.id
                    AND b.status IN ('confirmed', 'completed')),
      'completed', (SELECT count(DISTINCT c.id) FROM cohort c JOIN bookings b ON b.user_id = c.id
                    AND b.status = 'completed')
    )
  ) INTO result;

  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.admin_activity(p_actor UUID, p_limit INT DEFAULT 15)
RETURNS TABLE (kind TEXT, title TEXT, detail TEXT, at TIMESTAMPTZ)
LANGUAGE plpgsql STABLE SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin(p_actor) THEN
    RAISE EXCEPTION 'admin only' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT * FROM (
    (SELECT 'signup'::TEXT, u.full_name::TEXT,
            CASE WHEN u.role = 'owner' THEN 'joined as a shop owner'
                 WHEN u.role_chosen THEN 'joined as a renter' ELSE 'signed up' END,
            u.created_at
     FROM users u WHERE u.role <> 'admin' ORDER BY u.created_at DESC LIMIT p_limit)
    UNION ALL
    (SELECT 'shop'::TEXT, s.name::TEXT, 'registered in ' || s.city || ' (' || s.status::TEXT || ')', s.created_at
     FROM shops s ORDER BY s.created_at DESC LIMIT p_limit)
    UNION ALL
    (SELECT 'booking'::TEXT, u.full_name::TEXT, 'requested ' || v.name || ' at ' || s.name, b.created_at
     FROM bookings b JOIN users u ON u.id = b.user_id JOIN vehicles v ON v.id = b.vehicle_id
     JOIN shops s ON s.id = b.shop_id ORDER BY b.created_at DESC LIMIT p_limit)
    UNION ALL
    (SELECT 'status'::TEXT, s.name::TEXT, b.status::TEXT || ' a booking for ' || v.name, b.updated_at
     FROM bookings b JOIN vehicles v ON v.id = b.vehicle_id JOIN shops s ON s.id = b.shop_id
     WHERE b.status <> 'pending' AND b.updated_at > b.created_at + INTERVAL '1 second'
     ORDER BY b.updated_at DESC LIMIT p_limit)
    UNION ALL
    (SELECT 'review'::TEXT, u.full_name::TEXT, 'rated ' || s.name || ' ' || r.rating || '/5', r.created_at
     FROM reviews r JOIN users u ON u.id = r.user_id JOIN shops s ON s.id = r.shop_id
     ORDER BY r.created_at DESC LIMIT p_limit)
  ) feed
  ORDER BY 4 DESC
  LIMIT p_limit;
END $$;

-- ---------------------------------------------------------------------------
-- Storage: public bucket for vehicle photos, private bucket for KYC documents.
-- Uploads go through the backend with the service role, so no storage policies are needed.
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('vehicle-images', 'vehicle-images', TRUE, 3145728, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('kyc-docs', 'kyc-docs', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- Lock down the Data API: RLS on every app table, no grants for anon/authenticated.
-- ---------------------------------------------------------------------------
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['users', 'kyc_verifications', 'shops', 'vehicles', 'vehicle_images',
                           'bookings', 'payments', 'reviews'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated', t);
  END LOOP;
END $$;

DO $$ BEGIN
  ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
  ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated, PUBLIC;
EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;

REVOKE ALL ON FUNCTION public.is_admin(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_dashboard(UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_activity(UUID, INT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon, authenticated;
