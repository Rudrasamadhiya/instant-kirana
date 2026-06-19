import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('earnings')
export class Earning {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() storeId: string;
  @Column() orderId: string;
  @Column({ type: 'decimal' }) orderValue: number;
  @Column({ type: 'decimal', default: 0.15 }) commissionRate: number;
  @Column({ type: 'decimal' }) commissionAmount: number;
  @Column({ type: 'decimal' }) storeEarning: number;
  @Column({ default: 'pending' }) status: string; // pending | paid
  @Column({ nullable: true }) payoutId: string;
  @CreateDateColumn() createdAt: Date;
}
