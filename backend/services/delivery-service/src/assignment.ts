import { publish, TOPICS } from '@kirana/kafka-client';
import { logger } from '@kirana/common';
import { db, redis } from './index';

// Find nearest available delivery partner using Redis Geo and assign them
export async function handleAssignment(payload: {
  orderId: string;
  storeId: string;
  storeLocation: { lat: number; lng: number };
}) {
  const { orderId, storeId, storeLocation } = payload;

  // Get all online partners near the store (within 5km)
  const nearby = await redis.geoSearchWith(
    'delivery:locations',
    { longitude: storeLocation.lng, latitude: storeLocation.lat },
    { radius: 5, unit: 'km' },
    ['WITHDIST', 'ASC'],
  );

  // Find first available (not currently on a delivery)
  let assignedPartnerId: string | null = null;
  for (const partner of nearby) {
    const [memberId] = partner;
    const busy = await redis.get(`partner:busy:${memberId}`);
    if (!busy) {
      assignedPartnerId = String(memberId);
      break;
    }
  }

  if (!assignedPartnerId) {
    logger.warn({ orderId }, 'No available delivery partners nearby');
    return;
  }

  // Mark partner as busy
  await redis.set(`partner:busy:${assignedPartnerId}`, orderId, { EX: 3600 });

  // Persist assignment
  await db.query(
    `UPDATE deliveries SET partner_id = $1, status = 'assigned', updated_at = now() WHERE order_id = $2`,
    [assignedPartnerId, orderId],
  );

  // Get store and customer locations from DB
  const { rows } = await db.query(
    `SELECT o.delivery_address, s.location
     FROM orders o
     JOIN stores s ON s.id = o.store_id
     WHERE o.id = $1`,
    [orderId],
  );

  const order = rows[0];

  await publish(TOPICS.DELIVERY_ASSIGNED, {
    orderId,
    deliveryPartnerId: assignedPartnerId,
    storeId,
    storeLocation,
    customerLocation: order?.delivery_address?.location ?? { lat: 0, lng: 0 },
    assignedAt: new Date().toISOString(),
  }, orderId);

  logger.info({ orderId, assignedPartnerId }, 'Delivery partner assigned');
}
