import { Injectable } from '@nestjs/common';
import { Client } from '@upstash/qstash';

@Injectable()
export class QStashService {
  private client = new Client({ token: process.env.QSTASH_TOKEN });

  async scheduleAutoReject(orderId: string, delaySeconds: number = 120) {
    const url = `${process.env.ORDER_SERVICE_URL}/orders/auto-reject`;
    const response = await this.client.publishJSON({
      url,
      body: { orderId },
      delay: delaySeconds,
      headers: process.env.INTERNAL_WEBHOOK_SECRET
        ? { 'x-internal-secret': process.env.INTERNAL_WEBHOOK_SECRET }
        : undefined,
    });
    return response.messageId;
  }
}
