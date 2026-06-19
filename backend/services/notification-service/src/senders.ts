import { logger } from '@kirana/common';

// ─── Firebase Cloud Messaging (FCM) ──────────────────────
export async function sendPush(
  token: string,
  title: string,
  body: string,
  data?: Record<string, string>,
): Promise<void> {
  try {
    const payload = {
      to: token,
      notification: { title, body },
      data: data ?? {},
      priority: 'high',
      android: { priority: 'high' },
      apns: { headers: { 'apns-priority': '10' } },
    };

    const response = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `key=${process.env.FCM_SERVER_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    logger.debug({ result }, 'FCM push sent');
  } catch (err) {
    logger.error({ err, title }, 'FCM push failed');
  }
}

// ─── Twilio SMS ────────────────────────────────────────────
export async function sendSms(phone: string, message: string): Promise<void> {
  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_SID}/Messages.json`;
    const body = new URLSearchParams({ From: process.env.TWILIO_FROM!, To: phone, Body: message });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${process.env.TWILIO_SID}:${process.env.TWILIO_AUTH}`).toString('base64')}`,
      },
      body: body.toString(),
    });

    logger.debug({ phone, status: response.status }, 'SMS sent');
  } catch (err) {
    logger.error({ err, phone }, 'SMS failed');
  }
}
