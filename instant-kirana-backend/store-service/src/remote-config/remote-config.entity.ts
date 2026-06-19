import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/**
 * One row per app audience ('customer' | 'store' | 'delivery').
 * `json` holds the full Server-Driven-UI document: theme tokens, feature
 * flags, copy overrides and the home-screen section list. Admins PUT new
 * JSON and every app refreshes on next launch — no store release needed.
 */
@Entity('remote_config')
export class RemoteConfig {
  @PrimaryColumn()
  app: string;

  @Column({ type: 'text' })
  json: string;

  @UpdateDateColumn()
  updatedAt: Date;
}
