import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RemoteConfig } from './remote-config.entity';

/** Fallback served until an admin saves a config row. */
const DEFAULTS: Record<string, any> = {
  customer: {
    version: 1,
    // Theme overrides — any key of the app's colour tokens. Example festival
    // theme: { "brand": "#7A4DB3", "accent": "#E8B23A", "bg": "#F6F1FA" }
    theme: {},
    features: { banners: true, categories: true, announcement: true },
    strings: {},
    sections: [
      {
        type: 'announcement', id: 'welcome',
        emoji: '🌿', text: 'Fresh stock every morning — order before 10 AM for the fastest delivery!',
      },
    ],
  },
};

@Injectable()
export class RemoteConfigService {
  constructor(@InjectRepository(RemoteConfig) private repo: Repository<RemoteConfig>) {}

  async get(app: string) {
    const row = await this.repo.findOne({ where: { app } }).catch(() => null);
    if (row) {
      try { return { app, updatedAt: row.updatedAt, config: JSON.parse(row.json) }; }
      catch { /* fall through to default on corrupt JSON */ }
    }
    return { app, updatedAt: null, config: DEFAULTS[app] ?? DEFAULTS.customer };
  }

  async set(app: string, config: any) {
    const json = JSON.stringify(config ?? {});
    JSON.parse(json); // validate
    await this.repo.save({ app, json });
    return this.get(app);
  }
}
