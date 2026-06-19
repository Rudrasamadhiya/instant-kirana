-- ─────────────────────────────────────────────────────────
-- Instant Kirana — PostgreSQL schema
-- ─────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── users ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone           TEXT UNIQUE NOT NULL,
  name            TEXT,
  email           TEXT,
  role            TEXT NOT NULL DEFAULT 'customer',
  addresses       JSONB DEFAULT '[]',
  fcm_token       TEXT,
  wallet_balance  NUMERIC(10,2) DEFAULT 0,
  wallet_transactions JSONB DEFAULT '[]',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role  ON users(role);

-- ─── orders ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL REFERENCES users(id),
  store_id            TEXT NOT NULL,         -- MongoDB ObjectId as text
  delivery_partner_id UUID,
  items               JSONB NOT NULL DEFAULT '[]',
  total               NUMERIC(10,2) NOT NULL,
  payment_method      TEXT NOT NULL DEFAULT 'cod',
  payment_status      TEXT NOT NULL DEFAULT 'pending',
  payment_id          TEXT,
  delivery_address    JSONB,
  status              TEXT NOT NULL DEFAULT 'placed',
  otp                 TEXT,
  notes               TEXT,
  coupon_code         TEXT,
  discount            NUMERIC(10,2) DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_customer  ON orders(customer_id);
CREATE INDEX idx_orders_store     ON orders(store_id);
CREATE INDEX idx_orders_status    ON orders(status);
CREATE INDEX idx_orders_created   ON orders(created_at DESC);

-- ─── deliveries ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS deliveries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        UUID NOT NULL REFERENCES orders(id),
  partner_id      TEXT,
  customer_id     UUID REFERENCES users(id),
  status          TEXT NOT NULL DEFAULT 'pending',
  otp             TEXT,
  earnings        NUMERIC(8,2) DEFAULT 0,
  distance_km     NUMERIC(6,2),
  picked_at       TIMESTAMPTZ,
  delivered_at    TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_deliveries_partner ON deliveries(partner_id);
CREATE INDEX idx_deliveries_order   ON deliveries(order_id);

-- ─── delivery_partners ────────────────────────────────────
CREATE TABLE IF NOT EXISTS delivery_partners (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id),
  name            TEXT NOT NULL,
  phone           TEXT NOT NULL,
  vehicle         TEXT NOT NULL DEFAULT 'bike',
  vehicle_number  TEXT,
  is_online       BOOLEAN DEFAULT false,
  is_verified     BOOLEAN DEFAULT false,
  rating          NUMERIC(3,2) DEFAULT 5.0,
  total_deliveries INTEGER DEFAULT 0,
  total_earnings  NUMERIC(12,2) DEFAULT 0,
  bank_account    JSONB,
  documents       JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── payments ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            UUID UNIQUE NOT NULL REFERENCES orders(id),
  razorpay_order_id   TEXT,
  razorpay_payment_id TEXT,
  amount              NUMERIC(10,2) NOT NULL,
  method              TEXT DEFAULT 'cod',
  status              TEXT NOT NULL DEFAULT 'pending',
  refund_reason       TEXT,
  paid_at             TIMESTAMPTZ,
  refunded_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── store_owners (linked to stores in MongoDB) ───────────
CREATE TABLE IF NOT EXISTS store_owners (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id),
  mongo_store_id  TEXT,   -- MongoDB Store._id
  is_verified     BOOLEAN DEFAULT false,
  commission_pct  NUMERIC(4,2) DEFAULT 15.00,
  bank_account    JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── Trigger: auto-update updated_at ─────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['users','orders','deliveries','delivery_partners','payments'] LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON %s FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t, t
    );
  END LOOP;
END $$;
