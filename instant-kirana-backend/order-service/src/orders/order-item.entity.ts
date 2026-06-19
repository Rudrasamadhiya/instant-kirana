import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Order } from './order.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() orderId: string;
  @Column() productId: string;
  @Column() name: string;
  @Column({ nullable: true }) nameHindi: string;
  @Column({ type: 'decimal' }) price: number;
  @Column() quantity: number;
  @Column({ nullable: true }) unit: string;
  @Column({ default: true }) isAvailable: boolean;

  @ManyToOne(() => Order, (order) => order.items)
  @JoinColumn({ name: 'orderId' })
  order: Order;
}
