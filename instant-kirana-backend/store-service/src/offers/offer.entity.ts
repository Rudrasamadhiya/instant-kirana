import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index,
} from 'typeorm';

/**
 * A discount offer / coupon.
 *
 *  scope 'shop' → created by ONE shop owner, valid only at that shop.
 *  scope 'app'  → created by admin (e.g. paid by a product company),
 *                 valid at EVERY shop.
 *
 *  productIds empty/null → applies to the whole cart.
 *  productIds set        → discount applies only to those products' subtotal.
 *
 *  usageLimit null → unlimited; usageLimit 10 → only the FIRST 10 orders can
 *  redeem it (atomically counted), after that the offer disappears.
 */
@Entity('offers')
export class Offer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** shop | app */
  @Column({ default: 'shop' })
  scope: string;

  /** Owning shop for scope 'shop'; null for app-wide offers. */
  @Index()
  @Column({ nullable: true })
  storeId: string;

  @Column()
  title: string;                 // "10% off on all Amul milk"

  /** Coupon code, stored UPPERCASE, unique across the platform. */
  @Index({ unique: true })
  @Column()
  code: string;

  @Column({ nullable: true })
  description: string;

  /** percent | flat */
  @Column({ default: 'percent' })
  type: string;

  /** percent: 1–90 (% of eligible subtotal) · flat: rupees off */
  @Column({ type: 'decimal' })
  value: number;

  /** Minimum order subtotal (₹) to redeem. */
  @Column({ type: 'int', default: 0 })
  minOrder: number;

  /** Cap for percent discounts (₹). Null = no cap. */
  @Column({ type: 'int', nullable: true })
  maxDiscount: number;

  /** Product ids this offer is restricted to. Empty = whole cart. */
  @Column('text', { array: true, nullable: true })
  productIds: string[];

  /** First-N redemptions. Null = unlimited. */
  @Column({ type: 'int', nullable: true })
  usageLimit: number;

  @Column({ type: 'int', default: 0 })
  usedCount: number;

  @Column({ default: '🎁' })
  emoji: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true }) startsAt: Date;
  @Column({ nullable: true }) endsAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
