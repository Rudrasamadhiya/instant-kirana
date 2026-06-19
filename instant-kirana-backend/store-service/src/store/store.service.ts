import {
  Injectable, NotFoundException, BadRequestException, ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Redis } from '@upstash/redis';
import { Store } from './store.entity';
import { DeliveryBoy } from './delivery-boy.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

/** Straight-line distance between two coordinates, in km. */
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Map a raw Store entity to the shape the customer app expects. */
function toPublicStore(s: Store, distanceKm?: number | null) {
  // Real distance only — never fall back to the fake stored value
  const d = distanceKm ?? null;
  return {
    id:          s.id,
    name:        s.name,
    owner:       s.ownerName || s.ownerId,
    ownerId:     s.ownerId,
    phone:       s.phone || '',
    area:        s.locality || s.address || '',
    address:     s.address || '',
    landmark:    s.landmark || '',
    city:        s.city || '',
    pincode:     s.pincode || '',
    category:    s.category || 'kirana',
    lat:         s.lat != null ? Number(s.lat) : null,
    lng:         s.lng != null ? Number(s.lng) : null,
    banner:      s.photoUrl || 'https://placehold.co/600x300?text=' + encodeURIComponent(s.name),
    photos:      s.storePhotos || [],
    rating:      Number(s.rating) || 4.5,
    // ETA estimate: ~10 min handling + ~4 min per km, clamped to a sane range
    eta:         d != null ? Math.min(90, Math.max(12, Math.round(10 + d * 4))) : (s.eta || 22),
    distanceKm:  d != null ? Math.round(d * 10) / 10 : null,
    minOrder:    s.minOrder || 99,
    isOpen:      s.isOpen,
    openTime:    s.openTime,
    closeTime:   s.closeTime,
    totalOrders: s.totalOrders,
  };
}


@Injectable()
export class StoreService {
  private redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  constructor(
    @InjectRepository(Store) private storeRepo: Repository<Store>,
    @InjectRepository(DeliveryBoy) private boysRepo: Repository<DeliveryBoy>,
  ) {}

  async create(ownerId: string, dto: CreateStoreDto): Promise<Store> {
    const existing = await this.storeRepo.findOne({ where: { ownerId } });
    if (existing) throw new ConflictException('You already have a store. Edit it instead.');
    const store = this.storeRepo.create({ ...dto, ownerId, status: 'pending_approval' });
    return this.storeRepo.save(store);
  }

  async getMyStore(ownerId: string): Promise<Store> {
    const store = await this.storeRepo.findOne({ where: { ownerId } });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async update(ownerId: string, dto: UpdateStoreDto): Promise<Store> {
    const store = await this.storeRepo.findOne({ where: { ownerId } });
    if (!store) throw new NotFoundException('Store not found');

    Object.assign(store, dto);
    // A rejected store that fixes its details goes back into the review queue
    if (store.status === 'rejected') {
      store.status = 'pending_approval';
      store.rejectReason = null as any;
    }
    const saved = await this.storeRepo.save(store);
    await this.redis.del(`store:profile:${ownerId}`);
    await this.redis.del(`store:public:${store.id}`);
    return saved;
  }

  async toggleStatus(ownerId: string, isOpen: boolean): Promise<Store> {
    const store = await this.storeRepo.findOne({ where: { ownerId } });
    if (!store) throw new NotFoundException('Store not found');

    store.isOpen = isOpen;
    const saved = await this.storeRepo.save(store);

    await this.redis.set(`store:status:${store.id}`, isOpen ? 'open' : 'closed', { ex: 86400 });
    await this.redis.del(`store:profile:${ownerId}`);
    return saved;
  }

  async getStats(ownerId: string) {
    const store = await this.storeRepo.findOne({ where: { ownerId } });
    if (!store) throw new NotFoundException('Store not found');
    return { storeId: store.id, totalOrders: store.totalOrders, rating: store.rating };
  }

  // ── Admin verification ─────────────────────────────────────────────────────

  /** All stores waiting for review, oldest first. */
  async listPending() {
    const stores = await this.storeRepo.find({
      where: { status: 'pending_approval' },
      order: { createdAt: 'ASC' },
    });
    return { stores };
  }

  /** All stores regardless of status — admin overview. */
  async listAllForAdmin() {
    const stores = await this.storeRepo.find({ order: { createdAt: 'DESC' } });
    return { stores };
  }

  async approve(storeId: string) {
    const store = await this.storeRepo.findOne({ where: { id: storeId } });
    if (!store) throw new NotFoundException('Store not found');
    store.status = 'approved';
    store.verificationStatus = 'verified';
    store.rejectReason = null as any;
    const saved = await this.storeRepo.save(store);
    await this.redis.del(`store:profile:${store.ownerId}`);
    await this.redis.del(`store:public:${store.id}`);
    return saved;
  }

  async rejectStore(storeId: string, reason: string) {
    if (!reason?.trim()) throw new BadRequestException('A rejection reason is required');
    const store = await this.storeRepo.findOne({ where: { id: storeId } });
    if (!store) throw new NotFoundException('Store not found');
    store.status = 'rejected';
    store.verificationStatus = 'rejected';
    store.rejectReason = reason.trim();
    const saved = await this.storeRepo.save(store);
    await this.redis.del(`store:profile:${store.ownerId}`);
    return saved;
  }

  // ── Customer-facing (public) ─────────────────────────────────────────────

  /**
   * Return ALL approved stores — open AND closed. If the customer shares
   * lat/lng, each store gets a real distance and the list is sorted:
   * open stores first (nearest → farthest), then closed ones.
   * Stores without a GPS pin are listed after located ones in each group.
   */
  async listStores(lat?: number, lng?: number) {
    const stores = await this.storeRepo.find({ where: { status: 'approved' } });

    const hasLocation = Number.isFinite(lat) && Number.isFinite(lng);

    const withStatus = await Promise.all(
      stores.map(async (s) => {
        const rt = await this.redis.get<string>(`store:status:${s.id}`);
        const isOpen = rt === null ? s.isOpen : rt === 'open';

        let distance: number | null = null;
        if (hasLocation && s.lat != null && s.lng != null) {
          distance = haversineKm(lat!, lng!, Number(s.lat), Number(s.lng));
        }
        return { pub: toPublicStore({ ...s, isOpen } as Store, distance), isOpen, distance };
      }),
    );

    const byDistance = (a: typeof withStatus[0], b: typeof withStatus[0]) => {
      if (a.distance === null && b.distance === null) return 0;
      if (a.distance === null) return 1;   // un-located stores last
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    };
    const result = withStatus.sort((a, b) => {
      if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;  // open first
      return byDistance(a, b);
    });

    return { stores: result.map((x) => x.pub) };
  }

  /** Get a single store by its UUID — used by StoreDetail screen. */
  async getStoreById(id: string) {
    const store = await this.storeRepo.findOne({ where: { id } });
    if (!store) throw new NotFoundException('Store not found');
    return { store: toPublicStore(store) };
  }

  /** Search stores by name, city, locality or address — powers Search. */
  async searchStores(q: string) {
    if (!q?.trim()) return { stores: [] };

    const stores = await this.storeRepo.find({
      where: [
        { status: 'approved', name: ILike(`%${q}%`) },
        { status: 'approved', city: ILike(`%${q}%`) },
        { status: 'approved', locality: ILike(`%${q}%`) },
        { status: 'approved', address: ILike(`%${q}%`) },
      ],
    });

    return { stores: stores.map((s) => toPublicStore(s)) };
  }

  // ── Delivery boys (owner-managed) ──────────────────────────────────────────

  async listDeliveryBoys(ownerId: string) {
    const store = await this.getMyStore(ownerId);
    const boys = await this.boysRepo.find({
      where: { storeId: store.id, isActive: true },
      order: { createdAt: 'ASC' },
    });
    return { deliveryBoys: boys };
  }

  async addDeliveryBoy(ownerId: string, dto: { name: string; phone: string; vehicle?: string }) {
    if (!dto?.name?.trim()) throw new BadRequestException('Name is required');
    if (!/^\d{10}$/.test(dto?.phone ?? '')) throw new BadRequestException('Enter a valid 10-digit phone number');

    const store = await this.getMyStore(ownerId);

    const existing = await this.boysRepo.findOne({ where: { phone: dto.phone } });
    if (existing && existing.isActive) {
      throw new ConflictException('This phone number is already registered as a delivery partner');
    }
    if (existing && !existing.isActive) {
      // Re-activate a previously removed partner under this store
      existing.isActive = true;
      existing.storeId = store.id;
      existing.name = dto.name.trim();
      existing.vehicle = dto.vehicle ?? existing.vehicle;
      return this.boysRepo.save(existing);
    }

    const boy = this.boysRepo.create({
      storeId: store.id,
      name: dto.name.trim(),
      phone: dto.phone,
      vehicle: dto.vehicle ?? 'bike',
    });
    return this.boysRepo.save(boy);
  }

  async removeDeliveryBoy(ownerId: string, boyId: string) {
    const store = await this.getMyStore(ownerId);
    const boy = await this.boysRepo.findOne({ where: { id: boyId, storeId: store.id } });
    if (!boy) throw new NotFoundException('Delivery partner not found');
    boy.isActive = false;
    boy.isOnline = false;
    await this.boysRepo.save(boy);
    return { message: 'Delivery partner removed' };
  }

  /** Delivery app: the partner toggles on-duty / off-duty. */
  async setDeliveryBoyOnline(boyId: string, isOnline: boolean) {
    const boy = await this.boysRepo.findOne({ where: { id: boyId, isActive: true } });
    if (!boy) throw new NotFoundException('Delivery partner not found');
    boy.isOnline = isOnline;
    return this.boysRepo.save(boy);
  }

  /** Delivery app: own profile + the store they work for. */
  async getDeliveryBoyMe(boyId: string) {
    const boy = await this.boysRepo.findOne({ where: { id: boyId, isActive: true } });
    if (!boy) throw new NotFoundException('Delivery partner not found');
    const store = await this.storeRepo.findOne({ where: { id: boy.storeId } });
    return { deliveryBoy: boy, store: store ? toPublicStore(store) : null };
  }
}
