-- ─────────────────────────────────────────────────────────
-- Instant Kirana — ClickHouse analytics schema
-- Handles billions of events at sub-second query speed
-- ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS events (
  event_type   String,
  user_id      String,
  store_id     String,
  order_id     String,
  amount       Float64,
  city         String,
  properties   String,     -- JSON blob
  timestamp    DateTime64(3, 'Asia/Kolkata'),
  date         Date MATERIALIZED toDate(timestamp)
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (event_type, timestamp, store_id)
TTL date + INTERVAL 2 YEAR
SETTINGS index_granularity = 8192;

-- Pre-aggregated GMV by day (fast dashboard queries)
CREATE MATERIALIZED VIEW IF NOT EXISTS gmv_daily
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (date, store_id, city)
AS SELECT
  toDate(timestamp) AS date,
  store_id,
  city,
  sum(amount)    AS total_gmv,
  count()        AS total_orders,
  uniq(user_id)  AS unique_customers
FROM events
WHERE event_type = 'order.placed'
GROUP BY date, store_id, city;

-- Delivery performance view
CREATE MATERIALIZED VIEW IF NOT EXISTS delivery_stats
ENGINE = SummingMergeTree()
ORDER BY (date, city)
AS SELECT
  toDate(timestamp) AS date,
  city,
  count() AS total_deliveries
FROM events
WHERE event_type = 'order.delivered'
GROUP BY date, city;
