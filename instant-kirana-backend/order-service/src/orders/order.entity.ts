import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, OneToMany,
} from 'typeorm';
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column() storeId: string;
  @Column() customerId: string;
  @Column({ nullable: true }) customerName: string;
  @Column({ nullable: true }) customerPhone: string;
  @Column({ default: 'pending' }) status: string;
  @Column({ type: 'decimal' }) totalAmount: number;
  @Column({ nullable: true }) paymentMethod: string;
  @Column({ default: 'pending' }) paymentStatus: string;
  @Column({ type: 'jsonb', nullable: true }) deliveryAddress: any;
  @Column({ nullable: true }) instructions: string;
  @Column({ nullable: true }) couponCode: string;
  @Column({ type: 'decimal', default: 0 }) discountAmount: number;
  @Column({ nullable: true }) rejectReason: string;
  @Column({ nullable: true }) autoRejectJobId: string;

  // ── Delivery ──────────────────────────────────────────────────────────────
  /** Delivery boy auto-assigned when the store accepts the order. */
  @Column({ nullable: true }) deliveryBoyId: string;
  /** 4-digit OTP the customer gives the delivery boy on handover. */
  @Column({ nullable: true }) deliveryOtp: string;

  @Column({ nullable: true }) acceptedAt: Date;
  @Column({ nullable: true }) packedAt: Date;
  @Column({ nullable: true }) pickedAt: Date;
  @Column({ nullable: true }) deliveredAt: Date;
  @CreateDateColumn() createdAt: Date;

  @OneToMany(() => OrderItem, (item) => item.order, { eager: true })
  items: OrderItem[];
}
