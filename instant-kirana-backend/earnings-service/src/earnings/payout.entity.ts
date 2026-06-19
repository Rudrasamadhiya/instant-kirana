import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('payouts')
export class Payout {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() storeId: string;
  @Column({ type: 'decimal' }) amount: number;
  @Column({ type: 'date' }) periodFrom: Date;
  @Column({ type: 'date' }) periodTo: Date;
  @Column({ nullable: true }) razorpayPayoutId: string;
  @Column({ default: 'processing' }) status: string;
  @CreateDateColumn() createdAt: Date;
}
