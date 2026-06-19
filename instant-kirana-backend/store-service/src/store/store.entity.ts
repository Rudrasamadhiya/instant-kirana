import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn,
} from 'typeorm';

@Entity('stores')
export class Store {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  ownerId: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  ownerName: string;

  @Column({ nullable: true })
  phone: string;

  // ── Address ──────────────────────────────────────────────────────────────

  @Column({ nullable: true })
  address: string;           // house/flat/street

  @Column({ nullable: true })
  locality: string;          // area / mohalla

  @Column({ nullable: true })
  landmark: string;          // near landmark

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  pincode: string;

  @Column({ type: 'decimal', nullable: true })
  lat: number;

  @Column({ type: 'decimal', nullable: true })
  lng: number;

  // ── Store category ────────────────────────────────────────────────────────

  @Column({ nullable: true })
  category: string;          // e.g. kirana, grocery, medical, bakery

  // ── Photos ───────────────────────────────────────────────────────────────

  @Column({ nullable: true })
  photoUrl: string;          // primary/exterior photo URL

  @Column('text', { array: true, nullable: true })
  storePhotos: string[];     // [exterior, interior, signboard, ...]

  // ── Verification / Compliance ─────────────────────────────────────────────

  @Column({ nullable: true })
  gstNumber: string;         // 15-char GSTIN

  @Column({ nullable: true })
  fssaiLicense: string;      // 14-digit FSSAI (food licence)

  @Column({ nullable: true })
  shopLicenseNo: string;     // Shop & Establishment licence

  @Column({ nullable: true })
  panNumber: string;         // 10-char PAN

  /** pending_review | verified | rejected */
  @Column({ default: 'pending_review' })
  verificationStatus: string;

  // ── Operational ───────────────────────────────────────────────────────────

  @Column({ default: false })
  isOpen: boolean;

  /** pending_approval | approved | rejected | suspended */
  @Column({ default: 'pending_approval' })
  status: string;

  /** Set by admin when rejecting — shown to the owner so they can fix and resubmit. */
  @Column({ nullable: true })
  rejectReason: string;

  @Column({ nullable: true })
  openTime: string;

  @Column({ nullable: true })
  closeTime: string;

  @Column('int', { array: true, nullable: true })
  openDays: number[];

  /** Minimum order value in ₹ */
  @Column({ type: 'int', default: 99 })
  minOrder: number;

  /** Estimated delivery time in minutes */
  @Column({ type: 'int', default: 22 })
  eta: number;

  @Column({ type: 'decimal', default: 1.0 })
  distanceKm: number;

  // ── Banking ───────────────────────────────────────────────────────────────

  @Column({ nullable: true })
  bankAccount: string;

  @Column({ nullable: true })
  bankIfsc: string;

  @Column({ nullable: true })
  bankAccountName: string;

  @Column({ nullable: true })
  upiId: string;

  // ── Stats ─────────────────────────────────────────────────────────────────

  @Column({ type: 'decimal', default: 0 })
  rating: number;

  @Column({ default: 0 })
  totalOrders: number;

  @CreateDateColumn()
  createdAt: Date;
}
