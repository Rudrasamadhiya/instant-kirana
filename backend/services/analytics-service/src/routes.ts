import { Router } from 'express';
import { asyncHandler, ok } from '@kirana/common';
import { ch } from './index';

export const analyticsRoutes = Router();

// ─── GET /analytics/gmv?period=today|week|month ──────────
analyticsRoutes.get('/gmv', asyncHandler(async (req, res) => {
  const { period = 'today' } = req.query as any;

  const periodFilter: Record<string, string> = {
    today: `toDate(timestamp) = today()`,
    week:  `timestamp >= toStartOfWeek(now())`,
    month: `timestamp >= toStartOfMonth(now())`,
  };

  const result = await ch.query({
    query: `
      SELECT
        sum(amount) as gmv,
        count() as orders,
        uniq(user_id) as customers
      FROM events
      WHERE event_type = 'order.placed' AND ${periodFilter[period] ?? periodFilter.today}
    `,
    format: 'JSONEachRow',
  });

  const rows = await result.json();
  res.json(ok(rows[0] ?? { gmv: 0, orders: 0, customers: 0 }));
}));

// ─── GET /analytics/gmv/daily?days=7 ─────────────────────
analyticsRoutes.get('/gmv/daily', asyncHandler(async (req, res) => {
  const { days = '7' } = req.query as any;

  const result = await ch.query({
    query: `
      SELECT
        toDate(timestamp) as date,
        sum(amount) as gmv,
        count() as orders
      FROM events
      WHERE event_type = 'order.placed'
        AND timestamp >= now() - INTERVAL ${Number(days)} DAY
      GROUP BY date
      ORDER BY date ASC
    `,
    format: 'JSONEachRow',
  });

  const rows = await result.json();
  res.json(ok({ data: rows }));
}));

// ─── GET /analytics/stores/:storeId ──────────────────────
analyticsRoutes.get('/stores/:storeId', asyncHandler(async (req, res) => {
  const { storeId } = req.params;
  const { period = 'week' } = req.query as any;

  const result = await ch.query({
    query: `
      SELECT
        toDate(timestamp) as date,
        sum(amount) as revenue,
        count() as orders
      FROM events
      WHERE event_type = 'order.placed' AND store_id = '${storeId}'
        AND timestamp >= toStartOfWeek(now())
      GROUP BY date ORDER BY date ASC
    `,
    format: 'JSONEachRow',
  });

  const rows = await result.json();
  res.json(ok({ storeId, data: rows }));
}));

// ─── GET /analytics/top-stores ───────────────────────────
analyticsRoutes.get('/top-stores', asyncHandler(async (req, res) => {
  const result = await ch.query({
    query: `
      SELECT store_id, sum(amount) as revenue, count() as orders
      FROM events
      WHERE event_type = 'order.placed' AND timestamp >= toStartOfMonth(now())
      GROUP BY store_id
      ORDER BY revenue DESC LIMIT 10
    `,
    format: 'JSONEachRow',
  });

  res.json(ok({ stores: await result.json() }));
}));
