-- Baseline: schema as it existed before supabase/migrations was introduced.
-- Already applied on the hosted project (marked applied via 'supabase migration repair').

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('user', 'owner', 'admin');
CREATE TYPE vehicle_category AS ENUM ('bicycle', 'scooter', 'bike', 'car', 'suv');
CREATE TYPE vehicle_condition AS ENUM ('excellent', 'good', 'fair', 'needs_service');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'rejected', 'cancelled', 'completed');
CREATE TYPE payment_status AS ENUM ('created', 'paid', 'failed', 'refunded');
CREATE TYPE kyc_status AS ENUM ('not_started', 'pending', 'verified', 'failed');

CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name     VARCHAR(120) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    phone         VARCHAR(15),
    password_hash TEXT NOT NULL,
    role          user_role NOT NULL DEFAULT 'user',
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE kyc_verifications (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    status             kyc_status NOT NULL DEFAULT 'not_started',
    provider           VARCHAR(50),
    provider_reference VARCHAR(255),
    verified_at        TIMESTAMPTZ,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE shops (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name         VARCHAR(150) NOT NULL,
    description  TEXT,
    address      TEXT NOT NULL,
    city         VARCHAR(100) NOT NULL,
    location     GEOGRAPHY(Point, 4326) NOT NULL,
    phone        VARCHAR(15),
    is_verified  BOOLEAN NOT NULL DEFAULT FALSE,
    avg_rating   NUMERIC(3,2) NOT NULL DEFAULT 0,
    review_count INTEGER NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_shops_location ON shops USING GIST (location);
CREATE INDEX idx_shops_owner ON shops (owner_id);
CREATE INDEX idx_shops_city ON shops (city);

CREATE TABLE vehicles (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id        UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    name           VARCHAR(150) NOT NULL,
    brand          VARCHAR(80),
    model          VARCHAR(80),
    category       vehicle_category NOT NULL,
    model_year     SMALLINT,
    price_per_hour NUMERIC(10,2) CHECK (price_per_hour >= 0),
    price_per_day  NUMERIC(10,2) NOT NULL CHECK (price_per_day >= 0),
    condition      vehicle_condition NOT NULL DEFAULT 'good',
    is_available   BOOLEAN NOT NULL DEFAULT TRUE,
    specs          JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vehicles_shop ON vehicles (shop_id);
CREATE INDEX idx_vehicles_category ON vehicles (category);
CREATE INDEX idx_vehicles_price_day ON vehicles (price_per_day);

CREATE TABLE vehicle_images (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    image_url  TEXT NOT NULL,
    taken_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vehicle_images_vehicle ON vehicle_images (vehicle_id);

CREATE TABLE bookings (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id),
    vehicle_id          UUID NOT NULL REFERENCES vehicles(id),
    shop_id             UUID NOT NULL REFERENCES shops(id),
    start_time          TIMESTAMPTZ NOT NULL,
    end_time            TIMESTAMPTZ NOT NULL,
    total_amount        NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
    status              booking_status NOT NULL DEFAULT 'pending',
    cancellation_reason TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_time > start_time),
    EXCLUDE USING GIST (
        vehicle_id WITH =,
        tstzrange(start_time, end_time) WITH &&
    ) WHERE (status IN ('pending', 'confirmed'))
);

CREATE INDEX idx_bookings_user ON bookings (user_id);
CREATE INDEX idx_bookings_shop ON bookings (shop_id);
CREATE INDEX idx_bookings_vehicle ON bookings (vehicle_id);
CREATE INDEX idx_bookings_status ON bookings (status);

CREATE TABLE payments (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id           UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    razorpay_order_id    VARCHAR(100),
    razorpay_payment_id  VARCHAR(100),
    amount               NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
    status               payment_status NOT NULL DEFAULT 'created',
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_booking ON payments (booking_id);

CREATE TABLE reviews (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id      UUID NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id),
    shop_id         UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    vehicle_id      UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    rating          SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT,
    sentiment_label VARCHAR(20),
    sentiment_score NUMERIC(4,3),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reviews_shop ON reviews (shop_id);
CREATE INDEX idx_reviews_vehicle ON reviews (vehicle_id);
alter table payments add column if not exists razorpay_signature varchar(256);
alter table payments add column if not exists currency varchar(3) not null default 'INR';


ALTER TABLE payments ADD COLUMN IF NOT EXISTS razorpay_signature VARCHAR(256);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS currency VARCHAR(3) NOT NULL DEFAULT 'INR';
