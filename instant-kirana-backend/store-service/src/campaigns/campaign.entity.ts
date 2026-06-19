import {
  Entity, Column, PrimaryGeneratedColumn, CreateDateColumn,
} from 'typeorm';

/**
 * A campaign is anything the admin wants to show in the apps WITHOUT a code
 * change — created and edited entirely from the admin app:
 *
 *  type 'banner'     + audience 'customer' → Home-screen carousel card
 *                      (festive offers: Holi colours, summer ice cream, Diwali…)
 *  type 'stock_tip'  + audience 'store'    → "Stock up" card on the kirana
 *                      dashboard (e.g. "Navratri next week — stock sabudana,
 *                      kuttu atta, makhana")
 *  type 'sponsored'  + audience 'store'    → paid product recommendation to
 *                      shops (charge the product company; shows ⭐ Sponsored)
 */
@Entity('campaigns')
export class Campaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** banner | stock_tip | sponsored */
  @Column({ default: 'banner' })
  type: string;

  /** customer | store */
  @Column({ default: 'customer' })
  audience: string;

  /** Small caps label on the card, e.g. "HOLI SPECIAL", "NAVRATRI" */
  @Column({ default: '' })
  tag: string;

  @Column()
  title: string;            // "Free delivery on colours"

  @Column({ nullable: true })
  subtitle: string;         // "Holi orders above ₹199"

  /** Emoji shown on the card (keeps it light — no image needed). */
  @Column({ default: '🎉' })
  emoji: string;

  /** Optional banner image (overrides emoji look in customer app). */
  @Column({ nullable: true })
  imageUrl: string;

  /** Two hex colors for the gradient, e.g. ["#f97316","#dc2626"] */
  @Column('text', { array: true, nullable: true })
  colors: string[];

  /** Optional: tapping the card searches this in the app, e.g. "ice cream" */
  @Column({ nullable: true })
  searchQuery: string;

  /** For stock tips: comma list shown as chips — "Sabudana, Kuttu atta, Makhana" */
  @Column({ nullable: true })
  items: string;

  @Column({ default: true })
  isActive: boolean;

  /** Show window (inclusive). Null = always. */
  @Column({ nullable: true }) startsAt: Date;
  @Column({ nullable: true }) endsAt: Date;

  @Column({ default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;
}
