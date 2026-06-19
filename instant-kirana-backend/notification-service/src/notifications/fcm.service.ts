import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FcmService {
  private initialized = false;

  private init() {
    if (!this.initialized && !admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
      this.initialized = true;
    }
  }

  async sendOrderAlert(fcmToken: string, orderId: string, amount: number, itemCount: number) {
    this.init();
    return admin.messaging().send({
      token: fcmToken,
      notification: {
        title: `नया ऑर्डर आया! ₹${amount}`,
        body: `${itemCount} items — अभी accept करें`,
      },
      android: {
        priority: 'high',
        notification: {
          sound: 'order_alert',
          channelId: 'orders',
          priority: 'max',
          visibility: 'public',
        },
      },
      data: { orderId, type: 'order_new', action: 'open_order' },
    });
  }

  async sendGenericNotification(fcmToken: string, title: string, body: string, data?: any) {
    this.init();
    return admin.messaging().send({
      token: fcmToken,
      notification: { title, body },
      android: { priority: 'high' },
      data: data || {},
    });
  }
}
