/**
 * earnings-service  —  https://instant-kirana-earnings-service.vercel.app
 *
 * All routes require a valid JWT (store-owner role).
 * Not used directly by customers, but exported here for the kirana (owner) app
 * and any future customer-facing cashback/loyalty features.
 *
 *   GET  /earnings/summary        — lifetime + weekly earnings overview
 *   GET  /earnings/orders         — per-order earning records
 *   GET  /earnings/payouts        — payout history
 *   GET  /earnings/pending        — pending payout amount
 *   POST /earnings/record         — record earning after delivery (internal)
 *   POST /earnings/trigger-payout — trigger weekly payout (called by QStash cron)
 */
import { api, EarningSummary, EarningRecord, Payout } from './client';

/** Weekly + lifetime earnings summary for the authenticated store owner. */
export const getEarningsSummary = () =>
  api.get<{ summary: EarningSummary }>('/earnings/summary');

/** Per-order earning list for the authenticated store. */
export const getEarningsList = () =>
  api.get<{ earnings: EarningRecord[] }>('/earnings/orders');

/** Payout history for the authenticated store. */
export const getPayouts = () =>
  api.get<{ payouts: Payout[] }>('/earnings/payouts');

/** Pending (not-yet-paid) amount for the authenticated store. */
export const getPendingAmount = () =>
  api.get<{ pending: number }>('/earnings/pending');

// ── Internal ─────────────────────────────────────────────────────────────────

/** Called by order-service after a successful delivery. */
export const recordEarning = (storeId: string, orderId: string, orderValue: number) =>
  api.post('/earnings/record', { storeId, orderId, orderValue });

/** Trigger the weekly payout job. Normally called by a QStash cron. */
export const triggerPayout = (storeId?: string) =>
  api.post('/earnings/trigger-payout', storeId ? { storeId } : {});
