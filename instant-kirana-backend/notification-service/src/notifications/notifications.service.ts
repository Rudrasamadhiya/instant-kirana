import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FcmService } from './fcm.service';
import { SmsService } from './sms.service';
import { DeviceToken } from './device-token.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(DeviceToken) private tokenRepo: Repository<DeviceToken>,
    private fcm: FcmService,
    private sms: SmsService,
  ) {}

  async registerToken(ownerId: string, fcmToken: string, platform = 'android') {
    const existing = await this.tokenRepo.findOne({ where: { ownerId } });
    if (existing) {
      existing.fcmToken = fcmToken;
      existing.platform = platform;
      return this.tokenRepo.save(existing);
    }
    return this.tokenRepo.save(this.tokenRepo.create({ ownerId, fcmToken, platform }));
  }

  async sendOrderNew(storeId: string, orderId: string, amount: number, itemCount: number) {
    const tokens = await this.tokenRepo.find({ where: { ownerId: storeId } });
    const results = await Promise.allSettled(
      tokens.map(t => this.fcm.sendOrderAlert(t.fcmToken, orderId, amount, itemCount)),
    );
    return { sent: tokens.length, results };
  }

  async sendPayoutNotification(ownerId: string, amount: number, phone?: string) {
    const tokens = await this.tokenRepo.find({ where: { ownerId } });
    const msg = `₹${amount} आपके खाते में भेजे गए`;
    await Promise.allSettled(
      tokens.map(t => this.fcm.sendGenericNotification(t.fcmToken, 'पेमेंट आया!', msg, { type: 'payout' })),
    );
    if (phone) await this.sms.send(phone, msg);
  }

  async sendLowStock(ownerId: string, productName: string) {
    const tokens = await this.tokenRepo.find({ where: { ownerId } });
    await Promise.allSettled(
      tokens.map(t =>
        this.fcm.sendGenericNotification(t.fcmToken, 'स्टॉक कम है', `${productName} का स्टॉक कम है`, { type: 'low_stock' }),
      ),
    );
  }

  async sendStoreApproved(ownerId: string, phone?: string) {
    const tokens = await this.tokenRepo.find({ where: { ownerId } });
    const msg = 'आपकी दुकान approve हो गई!';
    await Promise.allSettled(
      tokens.map(t => this.fcm.sendGenericNotification(t.fcmToken, 'दुकान Approved!', msg, { type: 'store_approved' })),
    );
    if (phone) await this.sms.send(phone, msg);
  }
}
