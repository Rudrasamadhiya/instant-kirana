import {
  Controller, Get, Patch, Post, Body, Param, Query, UseGuards, Request,
  ForbiddenException,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  /** Require the delivery_boy role and return the delivery boy id. */
  private deliveryBoyId(req: any): string {
    if (req.user.role !== 'delivery_boy')
      throw new ForbiddenException('Delivery partner account required');
    return req.user.sub;
  }

  // ── Delivery-boy routes (static paths BEFORE :id wildcard) ────────────────

  @Get('delivery/active')
  @UseGuards(JwtAuthGuard)
  deliveryActive(@Request() req: any) {
    return this.ordersService.getDeliveryActive(this.deliveryBoyId(req));
  }

  @Get('delivery/history')
  @UseGuards(JwtAuthGuard)
  deliveryHistory(@Request() req: any) {
    return this.ordersService.getDeliveryHistory(this.deliveryBoyId(req));
  }

  @Patch(':id/picked')
  @UseGuards(JwtAuthGuard)
  markPicked(@Param('id') id: string, @Request() req: any) {
    return this.ordersService.markPicked(id, this.deliveryBoyId(req));
  }

  @Patch(':id/delivered')
  @UseGuards(JwtAuthGuard)
  markDelivered(
    @Param('id') id: string,
    @Request() req: any,
    @Body('otp') otp: string,
  ) {
    return this.ordersService.markDelivered(id, this.deliveryBoyId(req), otp);
  }

  // ── Store-owner routes ─────────────────────────────────────────────────────

  @Get()
  @UseGuards(JwtAuthGuard)
  async getOrders(
    @Request() req: any,
    @Query('status') status: string,
    @Query('customerId') customerId: string,
  ) {
    // Customer order history: only their own orders (JWT sub must match)
    if (customerId) {
      if (req.user.sub !== customerId) throw new ForbiddenException();
      return this.ordersService.getCustomerOrders(customerId);
    }
    const storeId = await this.ordersService.resolveStoreId(req.user);
    return this.ordersService.getOrders(storeId, status || 'pending');
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  async getHistory(@Request() req: any) {
    const storeId = await this.ordersService.resolveStoreId(req.user);
    return this.ordersService.getHistory(storeId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getOrder(@Param('id') id: string, @Request() req: any) {
    const order = await this.ordersService.getOrder(id);
    // Only the customer, the store owner, or the assigned delivery boy may view
    const sub = req.user.sub;
    if (order.customerId === sub || order.deliveryBoyId === sub) return order;
    const storeId = await this.ordersService.resolveStoreId(req.user).catch(() => null);
    if (order.storeId === storeId) return order;
    throw new ForbiddenException('Not your order');
  }

  // Called by customer app — customer must be logged in
  @Post()
  @UseGuards(JwtAuthGuard)
  createOrder(@Body() body: any, @Request() req: any) {
    return this.ordersService.createOrder({ ...body, customerId: req.user.sub });
  }

  @Patch(':id/accept')
  @UseGuards(JwtAuthGuard)
  async accept(@Param('id') id: string, @Request() req: any) {
    const storeId = await this.ordersService.resolveStoreId(req.user);
    return this.ordersService.accept(id, storeId);
  }

  @Patch(':id/reject')
  @UseGuards(JwtAuthGuard)
  async reject(
    @Param('id') id: string,
    @Request() req: any,
    @Body('reason') reason: string,
  ) {
    const storeId = await this.ordersService.resolveStoreId(req.user);
    return this.ordersService.reject(id, storeId, reason);
  }

  @Patch(':id/packed')
  @UseGuards(JwtAuthGuard)
  async markPacked(@Param('id') id: string, @Request() req: any) {
    const storeId = await this.ordersService.resolveStoreId(req.user);
    return this.ordersService.markPacked(id, storeId);
  }

  @Patch(':id/assign')
  @UseGuards(JwtAuthGuard)
  async assign(
    @Param('id') id: string,
    @Request() req: any,
    @Body('deliveryBoyId') deliveryBoyId: string,
  ) {
    const storeId = await this.ordersService.resolveStoreId(req.user);
    return this.ordersService.assignDeliveryBoy(id, storeId, deliveryBoyId);
  }

  @Patch(':id/items/:itemId/unavailable')
  @UseGuards(JwtAuthGuard)
  async markItemUnavailable(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Request() req: any,
  ) {
    const storeId = await this.ordersService.resolveStoreId(req.user);
    return this.ordersService.markItemUnavailable(id, itemId, storeId);
  }

  // QStash webhook — auto-reject after 2 minutes.
  // Protected by a shared secret so random callers can't cancel orders.
  @Post('auto-reject')
  autoReject(@Body('orderId') orderId: string, @Request() req: any) {
    const secret = process.env.INTERNAL_WEBHOOK_SECRET;
    if (secret && req.headers['x-internal-secret'] !== secret)
      throw new ForbiddenException();
    return this.ordersService.autoReject(orderId);
  }
}
