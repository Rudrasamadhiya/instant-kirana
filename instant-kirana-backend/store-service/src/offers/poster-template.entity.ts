import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn,
} from 'typeorm';

/**
 * A marketing-poster template. The kirana app renders these locally with the
 * shop's own details (name, photo, phone, area) + Instant Kirana branding,
 * then the owner downloads/shares the image on WhatsApp for free marketing.
 *
 * Admins add more templates from the admin console — no app update needed.
 */
@Entity('poster_templates')
export class PosterTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;               // "Grand Opening", "Festive Orange"

  /** Two hex colors for the background gradient. */
  @Column('text', { array: true })
  colors: string[];

  /** Big headline; {shop} is replaced with the shop name. */
  @Column()
  headline: string;           // "Now delivering home!" / "{shop} is online!"

  @Column({ nullable: true })
  subline: string;            // "Order from home · groceries in minutes"

  @Column({ default: '🛒' })
  emoji: string;

  /** dark | light text on the gradient */
  @Column({ default: 'light' })
  textTone: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;
}
