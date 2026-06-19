import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn,
} from 'typeorm';

/**
 * A delivery partner who works for ONE specific store.
 * Added by the store owner; logs into the delivery app with their phone + OTP.
 */
@Entity('delivery_boys')
export class DeliveryBoy {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  storeId: string;

  @Column()
  name: string;

  /** 10-digit phone — used to log into the delivery app. Unique across stores. */
  @Column({ unique: true })
  phone: string;

  @Column({ nullable: true })
  vehicle: string; // bike | scooter | cycle | on-foot

  @Column({ nullable: true })
  photoUrl: string;

  /** Soft delete — owner removed this partner. */
  @Column({ default: true })
  isActive: boolean;

  /** Toggled by the delivery boy in the delivery app (on duty / off duty). */
  @Column({ default: false })
  isOnline: boolean;

  @Column({ default: 0 })
  totalDeliveries: number;

  @CreateDateColumn()
  createdAt: Date;
}
