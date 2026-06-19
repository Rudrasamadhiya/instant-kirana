import {
  Injectable, NotFoundException, BadRequestException, ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Offer } from './offer.entity';
import { Store } from '../store/store.entity';

const CODE_RX = /^[A-Z0-9]{4,16}$/;

function isLive(o: Offer, now = new Date()): boolean {
  if (!o.isActive) return false;
  if (o.startsAt && o.startsAt > now) return false;
  if (o.endsAt && o.endsAt < now) return false;
  if (o.usageLimit != null && o.usedCount >= o.usageLimit) return false;
  return true;
}

/** Public shape — includes how many redemptions are left ("first 10 users"). */
function toPublic(o: Offer) {
  return {
    id: o.id, scope: o.scope, storeId: o.storeId,
    title: o.title, code: o.code, description: o.description,
    type: o.type, value: Number(o.value), minOrder: o.minOrder,
    maxDiscount: o.maxDiscount, productIds: o.productIds ?? [],
    usageLimit: o.usageLimit, usedCount: o.usedCount,
    usesLeft: o.usageLimit != null ? Math.max(0, o.usageLimit - o.usedCount) : null,
    emoji: o.emoji, isActive: o.isActive,
    startsAt: o.startsAt, endsAt: o.endsAt,
  };
}

@Injectable()
export class OffersService {
  constructor(
    @InjectRepository(Offer) private repo: Repository<Offer>,
    @InjectRepository(Store) private storeRepo: Repository<Store>,
  ) {}

  // ── Customer-facing ──────────────────────────────────────────────────────

  /** Live offers a customer sees on a shop page: that shop's + app-wide. */
  async listForStore(storeId: string) {
    const all = await this.repo.find({
      where: [{ storeId }, { scope: 'app' }],
      order: { createdAt: 'DESC' },
    });
    return { offers: all.filter(o => isLive(o)).map(toPublic) };
  }

  /**
   * Pre-checkout validation (estimate only — the order service re-validates
   * and counts the redemption atomically when the order is placed).
   */
  async validate(code: string, storeId: string, subtotal: number, productIds: string[]) {
    const offer = await this.repo.findOne({ where: { code: (code ?? '').trim().toUpperCase() } });
    if (!offer) throw new NotFoundException('Invalid coupon code');
    if (!isLive(offer)) throw new BadRequestException(
      offer.usageLimit != null && offer.usedCount >= offer.usageLimit
        ? 'This offer has been fully used'
        : 'This offer is not active right now');
    if (offer.scope === 'shop' && offer.storeId !== storeId)
      throw new BadRequestException('This coupon belongs to a different shop');
    if (subtotal < offer.minOrder)
      throw new BadRequestException(`Add ₹${Math.ceil(offer.minOrder - subtotal)} more to use this coupon (min ₹${offer.minOrder})`);

    // Eligible base: whole cart, or only matching products
    let eligible = subtotal;
    if (offer.productIds?.length) {
      const wanted = new Set(offer.productIds);
      const anyMatch = productIds.some(id => wanted.has(id));
      if (!anyMatch) throw new BadRequestException('This coupon applies to specific products that are not in your cart');
      eligible = -1; // client knows per-item prices; server-of-record computes at order time
    }

    const discount = eligible >= 0 ? this.computeDiscount(offer, eligible) : null;
    return { offer: toPublic(offer), discount, message: 'Coupon applied' };
  }

  computeDiscount(offer: Offer, eligibleSubtotal: number): number {
    let d = offer.type === 'flat'
      ? Number(offer.value)
      : (eligibleSubtotal * Number(offer.value)) / 100;
    if (offer.maxDiscount != null) d = Math.min(d, offer.maxDiscount);
    d = Math.min(d, eligibleSubtotal);
    return Math.round(d * 100) / 100;
  }

  // ── Shop owner ───────────────────────────────────────────────────────────

  private async myStore(ownerId: string): Promise<Store> {
    const store = await this.storeRepo.findOne({ where: { ownerId } });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async listMine(ownerId: string) {
    const store = await this.myStore(ownerId);
    const offers = await this.repo.find({ where: { storeId: store.id }, order: { createdAt: 'DESC' } });
    return { offers: offers.map(toPublic) };
  }

  async createForOwner(ownerId: string, dto: Partial<Offer>) {
    const store = await this.myStore(ownerId);
    return this.createOffer({ ...dto, scope: 'shop', storeId: store.id });
  }

  async toggleMine(ownerId: string, id: string, isActive: boolean) {
    const store = await this.myStore(ownerId);
    const offer = await this.repo.findOne({ where: { id, storeId: store.id } });
    if (!offer) throw new NotFoundException('Offer not found');
    offer.isActive = isActive;
    return toPublic(await this.repo.save(offer));
  }

  async removeMine(ownerId: string, id: string) {
    const store = await this.myStore(ownerId);
    const offer = await this.repo.findOne({ where: { id, storeId: store.id } });
    if (!offer) throw new NotFoundException('Offer not found');
    await this.repo.remove(offer);
    return { message: 'Offer deleted' };
  }

  // ── Admin (app-wide / sponsored-by-company offers) ───────────────────────

  async listAllAdmin() {
    const offers = await this.repo.find({ order: { createdAt: 'DESC' } });
    return { offers: offers.map(toPublic) };
  }

  async createAdmin(dto: Partial<Offer>) {
    return this.createOffer({ ...dto, scope: 'app', storeId: null as any });
  }

  async updateAdmin(id: string, dto: Partial<Offer>) {
    const offer = await this.repo.findOne({ where: { id } });
    if (!offer) throw new NotFoundException('Offer not found');
    if (dto.code) dto.code = String(dto.code).trim().toUpperCase();
    Object.assign(offer, dto);
    return toPublic(await this.repo.save(offer));
  }

  async removeAdmin(id: string) {
    const offer = await this.repo.findOne({ where: { id } });
    if (!offer) throw new NotFoundException('Offer not found');
    await this.repo.remove(offer);
    return { message: 'Offer deleted' };
  }

  // ── Shared create + validation ───────────────────────────────────────────

  private async createOffer(dto: Partial<Offer>) {
    if (!dto.title?.trim()) throw new BadRequestException('Offer name is required');
    const code = String(dto.code ?? '').trim().toUpperCase();
    if (!CODE_RX.test(code))
      throw new BadRequestException('Coupon code must be 4–16 letters/numbers (e.g. MILK10)');
    const value = Number(dto.value);
    if (!value || value <= 0) throw new BadRequestException('Discount value is required');
    if (dto.type === 'percent' && value > 90) throw new BadRequestException('Percent discount cannot exceed 90%');

    const existing = await this.repo.findOne({ where: { code } });
    if (existing) throw new ConflictException(`Code ${code} is already taken — try another`);

    const offer = this.repo.create({
      ...dto,
      title: dto.title.trim(),
      code,
      value,
      type: dto.type === 'flat' ? 'flat' : 'percent',
      minOrder: Number(dto.minOrder) || 0,
      maxDiscount: dto.maxDiscount != null && dto.maxDiscount !== ('' as any) ? Number(dto.maxDiscount) : null as any,
      usageLimit: dto.usageLimit != null && dto.usageLimit !== ('' as any) ? Number(dto.usageLimit) : null as any,
      productIds: dto.productIds?.length ? dto.productIds : null as any,
      startsAt: dto.startsAt ? new Date(dto.startsAt as any) : null as any,
      endsAt: dto.endsAt ? new Date(dto.endsAt as any) : null as any,
    });
    return toPublic(await this.repo.save(offer));
  }
}
