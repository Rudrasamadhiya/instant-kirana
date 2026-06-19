import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import axios from 'axios';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { OrdersGateway } from './orders.gateway';
import { QStashService } from './qstash.service';

/** Order statuses that count as "the delivery boy is busy". */
const ACTIVE_DELIVERY_STATUSES = ['accepted', 'packed', 'picked'];

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private ordersRepo: Repository<Order>,
    @InjectRepository(OrderItem) private itemsRepo: Repository<OrderItem>,
    @InjectDataSource() private dataSource: DataSource,
    private gateway: OrdersGateway,
    private qstash: QStashService,
  ) {}

  /**
   * Resolve the storeId for a JWT user. New tokens carry storeId directly;
   * older tokens only carry the owner id (sub), so fall back to a DB lookup
   * (all services share one Postgres database).
   */
  async resolveStoreId(user: { sub: string; storeId?: string }): Promise<string> {
    if (user.storeId) return user.storeId;
    const rows = await this.dataSource.query(
      'SELECT id FROM stores WHERE "ownerId" = $1 LIMIT 1', [user.sub],
    );
    if (!rows.length) throw new ForbiddenException('No store found for this account');
    return rows[0].id;
  }

  async getOrders(storeId: string, status: string) {
    return this.ordersRepo.find({ where: { storeId, status }, order: { createdAt: 'DESC' } });
  }

  async getHistory(storeId: string) {
    return this.ordersRepo.find({
      where: [
        { storeId, status: 'delivered' },
        { storeId, status: 'cancelled' },
        { storeId, status: 'auto_rejected' },
      ],
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async getCustomerOrders(customerId: string) {
    return this.ordersRepo.find({
      where: { customerId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async getOrder(id: string) {
    const order = await this.ordersRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  // Called by customer app when placing an order
  async createOrder(data: any): Promise<Order> {
    if (!data?.storeId || !data?.customerId || !Array.isArray(data.items) || !data.items.length) {
      throw new BadRequestException('storeId, customerId and items are required');
    }

    // Normalise items: customer app sends { productId, name, qty, price, unit }
    const normalisedItems = data.items.map((i: any) => ({
      productId: String(i.productId),
      name: String(i.name ?? ''),
      nameHindi: i.nameHindi ?? null,
      price: Number(i.price) || 0,
      quantity: Number(i.quantity ?? i.qty) || 1,
      unit: i.unit ?? null,
    }));

    // Compute the total server-side — never trust a client-sent total.
    const subtotal = normalisedItems.reduce(
      (sum: number, i: any) => sum + i.price * i.quantity, 0,
    );
    const deliveryFee = Number(data.deliveryFee) || 0;

    // ── Coupon redemption (atomic — honours "first N users only") ──────────
    let discountAmount = 0;
    let couponCode: string | null = null;
    if (data.couponCode) {
      const redeemed = await this.redeemCoupon(
        String(data.couponCode), data.storeId, subtotal, normalisedItems,
      );
      discountAmount = redeemed.discount;
      couponCode = redeemed.code;
    }

    const totalAmount = Math.max(0, Math.round((subtotal + deliveryFee - discountAmount) * 100) / 100);

    const order = this.ordersRepo.create({
      storeId: data.storeId,
      customerId: data.customerId,
      customerName: data.customerName ?? null,
      customerPhone: data.customerPhone ?? null,
      totalAmount,
      couponCode,
      discountAmount,
      paymentMethod: data.paymentMethod ?? data.payment ?? 'COD',
      deliveryAddress: data.deliveryAddress ?? (data.customerArea ? { area: data.customerArea } : null),
      instructions: data.instructions ?? null,
      status: 'pending',
      // 4-digit handover OTP shown to the customer, asked by the delivery boy
      deliveryOtp: String(Math.floor(1000 + Math.random() * 9000)),
    });
    const saved = await this.ordersRepo.save(order);

    const items = normalisedItems.map((i: any) =>
      this.itemsRepo.create({ ...i, orderId: saved.id }),
    );
    await this.itemsRepo.save(items);

    // Schedule 2-min auto-reject via QStash (best-effort)
    try {
      const jobId = await this.qstash.scheduleAutoReject(saved.id, 120);
      await this.ordersRepo.update(saved.id, { autoRejectJobId: jobId });
    } catch { /* QStash unavailable must not block order placement */ }

    // Emit real-time alert to store — best-effort, must never fail the order.
    try {
      this.gateway.emitNewOrder(saved.storeId, { ...saved, items, expiresAt: new Date(Date.now() + 120000) });
    } catch { /* realtime is an enhancement, not a requirement */ }

    // Notify via notification service (already swallows its own errors)
    this.notifyStore(saved.storeId, saved.id, totalAmount, items.length);

    return saved;
  }

  async accept(id: string, storeId: string) {
    const order = await this.getOrderForStore(id, storeId);
    if (order.status !== 'pending') throw new BadRequestException('Order cannot be accepted');
    order.status = 'accepted';
    order.acceptedAt = new Date();

    // ── Auto-assign a delivery boy from this store ──────────────────────────
    const boy = await this.pickAvailableDeliveryBoy(storeId);
    if (boy) order.deliveryBoyId = boy.id;

    const saved = await this.ordersRepo.save(order);
    this.gateway.emitOrderUpdate(storeId, id, 'accepted');
    if (boy) this.gateway.emitDeliveryAssigned(boy.id, saved);
    return saved;
  }

  /**
   * First-available assignment: an active (non-deleted) delivery boy of this
   * store who is online and has no order currently in progress. Falls back to
   * round-robin by "least recently assigned" among the free ones.
   */
  private async pickAvailableDeliveryBoy(storeId: string): Promise<{ id: string } | null> {
    try {
      const rows = await this.dataSource.query(
        `SELECT db.id
           FROM delivery_boys db
          WHERE db."storeId" = $1
            AND db."isActive" = true
            AND db."isOnline" = true
            AND NOT EXISTS (
              SELECT 1 FROM orders o
               WHERE o."deliveryBoyId" = db.id
                 AND o.status = ANY($2)
            )
          ORDER BY (
            SELECT COALESCE(MAX(o2."acceptedAt"), 'epoch'::timestamp)
              FROM orders o2 WHERE o2."deliveryBoyId" = db.id
          ) ASC
          LIMIT 1`,
        [storeId, ACTIVE_DELIVERY_STATUSES],
      );
      return rows[0] ?? null;
    } catch {
      return null; // table may not exist yet on first deploy
    }
  }

  /** Owner can manually (re)assign if no one was free at accept time. */
  async assignDeliveryBoy(id: string, storeId: string, deliveryBoyId: string) {
    const order = await this.getOrderForStore(id, storeId);
    if (!ACTIVE_DELIVERY_STATUSES.includes(order.status))
      throw new BadRequestException('Order is not in progress');

    const rows = await this.dataSource.query(
      'SELECT id FROM delivery_boys WHERE id = $1 AND "storeId" = $2 AND "isActive" = true',
      [deliveryBoyId, storeId],
    );
    if (!rows.length) throw new BadRequestException('Delivery boy not found for this store');

    order.deliveryBoyId = deliveryBoyId;
    const saved = await this.ordersRepo.save(order);
    this.gateway.emitDeliveryAssigned(deliveryBoyId, saved);
    return saved;
  }

  async reject(id: string, storeId: string, reason: string) {
    const order = await this.getOrderForStore(id, storeId);
    if (!['pending', 'accepted'].includes(order.status))
      throw new BadRequestException('Order cannot be rejected');
    order.status = 'cancelled';
    order.rejectReason = reason;
    const saved = await this.ordersRepo.save(order);
    this.gateway.emitOrderUpdate(storeId, id, 'cancelled');
    return saved;
  }

  async markPacked(id: string, storeId: string) {
    const order = await this.getOrderForStore(id, storeId);
    if (order.status !== 'accepted') throw new BadRequestException('Order must be accepted first');
    order.status = 'packed';
    order.packedAt = new Date();

    // If no delivery boy was free at accept time, retry now
    if (!order.deliveryBoyId) {
      const boy = await this.pickAvailableDeliveryBoy(storeId);
      if (boy) order.deliveryBoyId = boy.id;
    }

    const saved = await this.ordersRepo.save(order);
    this.gateway.emitOrderUpdate(storeId, id, 'packed');
    if (saved.deliveryBoyId) this.gateway.emitDeliveryAssigned(saved.deliveryBoyId, saved);
    return saved;
  }

  async markItemUnavailable(orderId: string, itemId: string, storeId: string) {
    await this.getOrderForStore(orderId, storeId); // ownership check
    await this.itemsRepo.update({ id: itemId, orderId }, { isAvailable: false });
    return this.getOrder(orderId);
  }

  // ── Delivery-boy side ──────────────────────────────────────────────────────

  async getDeliveryActive(deliveryBoyId: string) {
    return this.ordersRepo.find({
      where: { deliveryBoyId, status: In(ACTIVE_DELIVERY_STATUSES) },
      order: { acceptedAt: 'ASC' },
    });
  }

  async getDeliveryHistory(deliveryBoyId: string) {
    return this.ordersRepo.find({
      where: { deliveryBoyId, status: 'delivered' },
      order: { deliveredAt: 'DESC' },
      take: 50,
    });
  }

  async markPicked(id: string, deliveryBoyId: string) {
    const order = await this.getOrderForDeliveryBoy(id, deliveryBoyId);
    if (order.status !== 'packed') throw new BadRequestException('Order is not packed yet');
    order.status = 'picked';
    order.pickedAt = new Date();
    const saved = await this.ordersRepo.save(order);
    this.gateway.emitOrderUpdate(order.storeId, id, 'picked');
    return saved;
  }

  async markDelivered(id: string, deliveryBoyId: string, otp: string) {
    const order = await this.getOrderForDeliveryBoy(id, deliveryBoyId);
    if (order.status !== 'picked') throw new BadRequestException('Order is not picked up yet');
    if (order.deliveryOtp && String(otp).trim() !== order.deliveryOtp)
      throw new BadRequestException('Wrong OTP — ask the customer for the 4-digit code');

    order.status = 'delivered';
    order.deliveredAt = new Date();
    if (order.paymentMethod === 'COD') order.paymentStatus = 'paid';
    const saved = await this.ordersRepo.save(order);
    this.gateway.emitOrderUpdate(order.storeId, id, 'delivered');
    this.recordEarning(saved);
    return saved;
  }

  // Called by QStash webhook after 2 minutes
  async autoReject(orderId: string) {
    const order = await this.ordersRepo.findOne({ where: { id: orderId } });
    if (!order || order.status !== 'pending') return { skipped: true };
    order.status = 'auto_rejected';
    order.rejectReason = 'Store did not respond within 2 minutes';
    await this.ordersRepo.save(order);
    this.gateway.emitOrderUpdate(order.storeId, orderId, 'auto_rejected');
    return { autoRejected: true, orderId };
  }

  private async getOrderForStore(id: string, storeId: string) {
    const order = await this.ordersRepo.findOne({ where: { id, storeId } });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  private async getOrderForDeliveryBoy(id: string, deliveryBoyId: string) {
    const order = await this.ordersRepo.findOne({ where: { id, deliveryBoyId } });
    if (!order) throw new NotFoundException('Order not found or not assigned to you');
    return order;
  }

  /**
   * Validates a coupon and counts the redemption ATOMICALLY:
   * the usedCount increment only succeeds while usageLimit isn't reached,
   * so "first 10 users" can never be oversubscribed even under racing orders.
   * (Offers live in the shared Postgres, managed by the store service.)
   */
  private async redeemCoupon(
    rawCode: string, storeId: string, subtotal: number,
    items: Array<{ productId: string; price: number; quantity: number }>,
  ): Promise<{ code: string; discount: number }> {
    const code = rawCode.trim().toUpperCase();
    const rows = await this.dataSource.query(
      `SELECT * FROM offers WHERE code = $1 LIMIT 1`, [code],
    ).catch(() => []);
    const offer = rows[0];
    if (!offer) throw new BadRequestException('Invalid coupon code');

    const now = new Date();
    if (!offer.isActive) throw new BadRequestException('This offer is not active');
    if (offer.startsAt && new Date(offer.startsAt) > now) throw new BadRequestException('This offer has not started yet');
    if (offer.endsAt && new Date(offer.endsAt) < now) throw new BadRequestException('This offer has expired');
    if (offer.scope === 'shop' && offer.storeId !== storeId)
      throw new BadRequestException('This coupon belongs to a different shop');
    if (subtotal < Number(offer.minOrder || 0))
      throw new BadRequestException(`Minimum order ₹${offer.minOrder} to use this coupon`);

    // Eligible base: whole cart, or only the offer's products
    let eligible = subtotal;
    if (offer.productIds?.length) {
      const wanted = new Set<string>(offer.productIds);
      eligible = items
        .filter(i => wanted.has(i.productId))
        .reduce((s, i) => s + i.price * i.quantity, 0);
      if (eligible <= 0)
        throw new BadRequestException('This coupon applies to specific products not in your cart');
    }

    let discount = offer.type === 'flat'
      ? Number(offer.value)
      : (eligible * Number(offer.value)) / 100;
    if (offer.maxDiscount != null) discount = Math.min(discount, Number(offer.maxDiscount));
    discount = Math.min(discount, eligible);
    discount = Math.round(discount * 100) / 100;

    // Atomic first-N redemption
    const updated = await this.dataSource.query(
      `UPDATE offers SET "usedCount" = "usedCount" + 1
        WHERE id = $1 AND ("usageLimit" IS NULL OR "usedCount" < "usageLimit")
        RETURNING id`,
      [offer.id],
    );
    // TypeORM returns [rows, affected] for UPDATE…RETURNING — handle both shapes
    const returnedRows = Array.isArray(updated?.[0]) ? updated[0] : updated;
    if (!returnedRows?.length)
      throw new BadRequestException('Sorry — this offer has just been fully used');

    return { code, discount };
  }

  private async notifyStore(storeId: string, orderId: string, amount: number, itemCount: number) {
    try {
      await axios.post(`${process.env.NOTIFICATION_SERVICE_URL}/notifications/order-new`, {
        storeId, orderId, amount, itemCount,
      });
    } catch { /* notification failures must never block orders */ }
  }

  private async recordEarning(order: Order) {
    try {
      await axios.post(`${process.env.EARNINGS_SERVICE_URL}/earnings/record`, {
        storeId: order.storeId,
        orderId: order.id,
        orderValue: Number(order.totalAmount),
      });
    } catch { /* earnings recording is best-effort */ }
  }
}
