import { Entity, Column, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('device_tokens')
export class DeviceToken {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() ownerId: string;
  @Column() fcmToken: string;
  @Column({ default: 'android' }) platform: string;
  @UpdateDateColumn() updatedAt: Date;
}
