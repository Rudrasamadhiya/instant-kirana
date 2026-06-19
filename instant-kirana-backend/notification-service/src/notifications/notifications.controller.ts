import { Controller, Post, Get, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@Controller('notifications')
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Post('fcm-token')
  @UseGuards(JwtAuthGuard)
  registerToken(
    @Request() req: any,
    @Body('fcmToken') fcmToken: string,
    @Body('platform') platform: string,
  ) {
    return this.notificationsService.registerToken(req.user.sub, fcmToken, platform);
  }

  // Called internally by Order Service (no auth — internal only)
  @Post('order-new')
  sendOrderNew(@Body() body: any) {
    return this.notificationsService.sendOrderNew(
      body.storeId, body.orderId, body.amount, body.itemCount,
    );
  }

  @Post('payout')
  sendPayout(@Body() body: any) {
    return this.notificationsService.sendPayoutNotification(body.ownerId, body.amount, body.phone);
  }

  @Post('low-stock')
  sendLowStock(@Body() body: any) {
    return this.notificationsService.sendLowStock(body.ownerId, body.productName);
  }

  @Post('store-approved')
  sendStoreApproved(@Body() body: any) {
    return this.notificationsService.sendStoreApproved(body.ownerId, body.phone);
  }

  @Post('test')
  sendTest(@Body() body: any) {
    return this.notificationsService.sendOrderNew(body.storeId, 'test-order', 299, 3);
  }
}
