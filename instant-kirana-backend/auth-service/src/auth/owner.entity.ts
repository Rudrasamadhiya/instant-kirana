import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('owners')
export class Owner {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 10 })
  phone: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  fcmToken: string;

  @Column({ default: 'hi' })
  language: string;

  @CreateDateColumn()
  createdAt: Date;
}
