import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import axios from 'axios';

/**
 * Stateless OTP using HMAC-SHA256.
 *
 * OTP = HMAC(JWT_SECRET, phone:window) mod 900000 + 100000
 * where window = floor(epoch_seconds / 600)  →  changes every 10 minutes.
 *
 * send-otp  : compute OTP for current window, return as devOtp (no Redis write)
 * verify-otp: recompute for current + previous window (handles boundary crossings)
 *
 * Benefits over Redis storage:
 *   - Works across all Vercel cold-start instances with zero coordination
 *   - No Redis read/write latency or replication lag
 *   - OTP valid for up to ~20 minutes
 */
@Injectable()
export class OtpService {
  private secret(): string {
    return process.env.OTP_SECRET || process.env.JWT_SECRET || 'change-me-in-env';
  }

  private currentWindow(): number {
    return Math.floor(Date.now() / 1000 / 600); // new window every 10 min
  }

  private compute(phone: string, window: number): string {
    const hash = crypto
      .createHmac('sha256', this.secret())
      .update(`${phone}:${window}`)
      .digest('hex');
    // 6-digit code always starting with 1-9
    return (parseInt(hash.slice(0, 8), 16) % 900000 + 100000).toString();
  }

  generateOtp(phone: string): string {
    return this.compute(phone, this.currentWindow());
  }

  verifyOtp(phone: string, otp: string): boolean {
    const candidate = otp.trim();
    // Accept current window and one previous (handles requests near the boundary)
    for (let delta = 0; delta <= 1; delta++) {
      const expected = this.compute(phone, this.currentWindow() - delta);
      // SECURITY: never log OTP values
      if (expected === candidate) return true;
    }
    return false;
  }

  /**
   * Sends OTP via Fast2SMS.
   * Returns true if SMS was delivered, false otherwise.
   * Caller includes devOtp in the response when this returns false.
   */
  async sendSms(phone: string, otp: string): Promise<boolean> {
    if (!process.env.FAST2SMS_API_KEY || process.env.FAST2SMS_API_KEY.startsWith('REPLACE')) {
      console.log(`[DEV OTP] phone=${phone} otp=${otp}`);
      return false;
    }

    try {
      const res = await axios.get('https://www.fast2sms.com/dev/bulkV2', {
        headers: { authorization: process.env.FAST2SMS_API_KEY },
        params: {
          route:            'otp',
          variables_values: otp,
          flash:            0,
          numbers:          phone,
        },
        timeout: 8000,
      });

      if (res.data?.return === true) return true;

      console.warn('[OTP] Fast2SMS non-success:', res.data);
      console.log(`[DEV OTP] phone=${phone} otp=${otp}`);
      return false;
    } catch (err: any) {
      console.warn('[OTP] Fast2SMS error:', err?.response?.data ?? err?.message);
      console.log(`[DEV OTP] phone=${phone} otp=${otp}`);
      return false;
    }
  }
}
