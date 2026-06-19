import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual } from 'typeorm';
import axios from 'axios';
import Razorpay from 'razorpay';
import { Earning } from './earning.entity';
import { Payout } from './payout.entity';

@Injectable()
export class EarningsService {
  private razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  constructor(
    @InjectRepository(Earning) private earningsRepo: Repository<Earning>,
    @InjectRepository(Payout) private payoutsRepo: Repository<Payout>,
  ) {}

  // Called via webhook from Order Service when order is delivered
  async recordEarning(storeId: string, orderId: string, orderValue: number) {
    const commissionRate = parseFloat(process.env.COMMISSION_RATE || '0.15');
    const commissionAmount = orderValue * commissionRate;
    const storeEarning = orderValue - commissionAmount;

    const earning = this.earningsRepo.create({
      storeId, orderId, orderValue, commissionRate, commissionAmount, storeEarning,
    });
    return this.earningsRepo.save(earning);
  }

  async getSummary(storeId: string) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const weekStart = new Date(today); weekStart.setDate(today.getDate() - today.getDay());
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [todayData, weekData, monthData] = await Promise.all([
      this.earningsRepo.find({ where: { storeId, createdAt: MoreThanOrEqual(today) } }),
      this.earningsRepo.find({ where: { storeId, createdAt: MoreThanOrEqual(weekStart) } }),
      this.earningsRepo.find({ where: { storeId, createdAt: MoreThanOrEqual(monthStart) } }),
    ]);

    const sum = (arr: Earning[]) => arr.reduce((acc, e) => acc + Number(e.storeEarning), 0);
    return {
      today: { amount: sum(todayData), orders: todayData.length },
      week: { amount: sum(weekData), orders: weekData.length },
      month: { amount: sum(monthData), orders: monthData.length },
    };
  }

  async getEarningsList(storeId: string) {
    return this.earningsRepo.find({ where: { storeId }, order: { createdAt: 'DESC' }, take: 50 });
  }

  async getPayouts(storeId: string) {
    return this.payoutsRepo.find({ where: { storeId }, order: { createdAt: 'DESC' } });
  }

  async getPendingAmount(storeId: string) {
    const pending = await this.earningsRepo.find({ where: { storeId, status: 'pending' } });
    const amount = pending.reduce((acc, e) => acc + Number(e.storeEarning), 0);
    return { storeId, pendingAmount: amount, pendingOrders: pending.length };
  }

  // Called by QStash every Monday at 10 AM
  async triggerWeeklyPayout(storeId?: string) {
    const query = this.earningsRepo.createQueryBuilder('e')
      .select('e.storeId', 'storeId')
      .addSelect('SUM(e.storeEarning)', 'total')
      .where('e.status = :status', { status: 'pending' })
      .groupBy('e.storeId');

    if (storeId) query.andWhere('e.storeId = :storeId', { storeId });

    const rows = await query.getRawMany();
    const results = [];

    for (const row of rows) {
      if (parseFloat(row.total) < 1) continue;
      try {
        const payout = await this.processStorePayout(row.storeId, parseFloat(row.total));
        results.push({ storeId: row.storeId, success: true, payout });
      } catch (err) {
        results.push({ storeId: row.storeId, success: false, error: err.message });
      }
    }
    return { processed: results.length, results };
  }

  private async processStorePayout(storeId: string, amount: number) {
    const periodTo = new Date();
    const periodFrom = new Date(periodTo); periodFrom.setDate(periodFrom.getDate() - 7);

    const payout = await this.payoutsRepo.save(
      this.payoutsRepo.create({ storeId, amount, periodFrom, periodTo }),
    );

    // TODO: call Razorpay Route API with store bank details
    // const rPayout = await this.razorpay.payouts.create({ account_number: ..., amount: amount * 100, ... });
    // await this.payoutsRepo.update(payout.id, { razorpayPayoutId: rPayout.id, status: 'paid' });

    await this.earningsRepo.update({ storeId, status: 'pending' }, { status: 'paid', payoutId: payout.id });

    // Notify store
    try {
      await axios.post(`${process.env.NOTIFICATION_SERVICE_URL}/notifications/payout`, {
        ownerId: storeId, amount,
      });
    } catch {}

    return payout;
  }
}
