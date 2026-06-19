import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { EarningsService } from './earnings.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@Controller('earnings')
export class EarningsController {
  constructor(private earningsService: EarningsService) {}

  @Get('summary')
  @UseGuards(JwtAuthGuard)
  getSummary(@Request() req: any) {
    return this.earningsService.getSummary(req.user.storeId);
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard)
  getEarningsList(@Request() req: any) {
    return this.earningsService.getEarningsList(req.user.storeId);
  }

  @Get('payouts')
  @UseGuards(JwtAuthGuard)
  getPayouts(@Request() req: any) {
    return this.earningsService.getPayouts(req.user.storeId);
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard)
  getPending(@Request() req: any) {
    return this.earningsService.getPendingAmount(req.user.storeId);
  }

  // Called by Order Service when order is delivered
  @Post('record')
  recordEarning(@Body() body: any) {
    return this.earningsService.recordEarning(body.storeId, body.orderId, body.orderValue);
  }

  // Called by QStash CRON every Monday 10 AM
  @Post('trigger-payout')
  triggerPayout(@Body('storeId') storeId?: string) {
    return this.earningsService.triggerWeeklyPayout(storeId);
  }
}
