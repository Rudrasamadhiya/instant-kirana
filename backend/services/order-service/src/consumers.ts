import { TOPICS, PaymentEvent, DeliveryAssignedEvent, logger } from '@kirana/common';
import { db, redis } from './index';

export async function handleKafkaMessage(topic: string, payload: unknown): Promise<void> {
  switch (topic) {
    case TOPICS.PAYMENT_SUCCESS: {
      const event = payload as PaymentEvent;
      await db.query(
        `UPDATE orders SET payment_status = 'paid', payment_id = $1, updated_at = now() WHERE id = $2`,
        [event.paymentId, event.orderId],
      );
      await redis.del(`order:${event.orderId}`);
      logger.info({ orderId: event.orderId }, 'Payment marked as paid');
      break;
    }

    case TOPICS.PAYMENT_FAILED: {
      const event = payload as PaymentEvent;
      await db.query(
        `UPDATE orders SET payment_status = 'failed', status = 'cancelled', updated_at = now() WHERE id = $1`,
        [event.orderId],
      );
      await redis.del(`order:${event.orderId}`);
      logger.warn({ orderId: event.orderId }, 'Order cancelled due to payment failure');
      break;
    }

    case TOPICS.DELIVERY_ASSIGNED: {
      const event = payload as DeliveryAssignedEvent;
      await db.query(
        `UPDATE orders SET delivery_partner_id = $1, updated_at = now() WHERE id = $2`,
        [event.deliveryPartnerId, event.orderId],
      );
      await redis.del(`order:${event.orderId}`);
      logger.info({ orderId: event.orderId, partnerId: event.deliveryPartnerId }, 'Delivery partner assigned');
      break;
    }

    default:
      logger.warn({ topic }, 'order-service received unknown topic');
  }
}
