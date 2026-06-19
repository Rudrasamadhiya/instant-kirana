import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class SmsService {
  async send(phone: string, message: string) {
    try {
      await axios.post(
        'https://api.msg91.com/api/v2/sendsms',
        {
          sender: process.env.MSG91_SENDER_ID,
          route: '4',
          country: '91',
          sms: [{ message, to: [`91${phone}`] }],
        },
        { headers: { authkey: process.env.MSG91_AUTH_KEY } },
      );
    } catch (err) {
      console.error('SMS failed:', err.message);
    }
  }
}
