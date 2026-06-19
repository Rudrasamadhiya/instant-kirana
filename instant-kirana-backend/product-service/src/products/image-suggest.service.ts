import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { CatalogProduct } from './catalog.schema';

/**
 * Suggests product images for the Add Product screen.
 *
 * Primary:  Google Custom Search (image mode) — needs two env vars:
 *           GOOGLE_API_KEY  (console.cloud.google.com → Custom Search API)
 *           GOOGLE_CSE_ID   (programmablesearchengine.google.com, "Search whole web" + Images ON)
 *           Free tier: 100 searches/day.
 *
 * Fallback: Open Food Facts (free, no key) — good coverage of Indian
 *           packaged food brands like Amul, Parle, Britannia.
 *
 * The app shows these in a grid; the owner picks 1–4; the chosen ones are
 * imported into OUR Firebase storage via media-service /media/import
 * (we never hotlink third-party URLs in the customer app).
 */
@Injectable()
export class ImageSuggestService {
  constructor(
    @InjectModel(CatalogProduct.name) private catalogModel: Model<CatalogProduct>,
  ) {}

  /**
   * DAILY AUTO IMAGE-FILL — called by a free cron service (cron-job.org)
   * every 30 min; needs NO laptop. Each call:
   *   1. picks `batch` catalog products without images (most-stocked first)
   *   2. googles "<brand> <name> <size> <category> product" per product
   *   3. saves the top 2-3 real product images
   *
   * KEY ROTATION: put all 5 keys (one per Gmail) in env:
   *   GOOGLE_KEYS=key1,key2,key3,key4,key5     (shared GOOGLE_CSE_ID)
   * Each key gives 100 free queries/day → 5 keys ≈ 500 products/day.
   * Exhausted keys (HTTP 429) are skipped automatically until all are dry.
   */
  async fillImages(batch = 15) {
    const keys = (process.env.GOOGLE_KEYS || process.env.GOOGLE_API_KEY || '')
      .split(',').map(k => k.trim()).filter(Boolean);
    const cx = process.env.GOOGLE_CSE_ID;
    if (!keys.length || !cx) {
      return { error: 'Set GOOGLE_KEYS (comma-separated) and GOOGLE_CSE_ID env vars' };
    }

    const docs = await this.catalogModel.find({
      $and: [
        { $or: [{ imageUrl: { $exists: false } }, { imageUrl: null }, { imageUrl: '' }] },
        { imageTried: { $ne: true } } as any,
        { brand: { $nin: [null, '', 'Loose', 'Local'] } },
      ],
    }).sort({ usageCount: -1, createdAt: 1 }).limit(batch);

    const dead = new Set<number>();          // keys that hit today's quota
    let ki = Math.floor(Math.random() * keys.length);
    let found = 0, processed = 0;

    for (const doc of docs) {
      // Use EVERYTHING we know to find the right image
      const q = [doc.brand, doc.name, doc.size, doc.category, 'product india']
        .filter(Boolean).join(' ');

      let urls: string[] = [];
      for (let tries = 0; tries < keys.length; tries++) {
        const idx = (ki + tries) % keys.length;
        if (dead.has(idx)) continue;
        try {
          const { data } = await axios.get('https://www.googleapis.com/customsearch/v1', {
            params: { key: keys[idx], cx, q, searchType: 'image', num: 3, safe: 'active', imgSize: 'large' },
            timeout: 7000,
          });
          urls = (data.items ?? []).map((i: any) => i.link)
            .filter((u: string) => /^https:\/\//.test(u)).slice(0, 3);
          ki = idx; // stick with a working key
          break;
        } catch (e: any) {
          if (e?.response?.status === 429) { dead.add(idx); continue; } // quota gone
          break; // other error — skip this product, don't burn keys
        }
      }
      if (dead.size >= keys.length) break;   // all 5 quotas exhausted for today

      processed++;
      if (urls.length) {
        await this.catalogModel.updateOne(
          { _id: doc._id },
          { $set: { imageUrl: urls[0], images: urls, imageTried: true } as any },
        );
        found++;
      } else {
        await this.catalogModel.updateOne({ _id: doc._id }, { $set: { imageTried: true } as any });
      }
    }

    const remaining = await this.catalogModel.countDocuments({
      $or: [{ imageUrl: { $exists: false } }, { imageUrl: null }, { imageUrl: '' }],
    });
    return { processed, found, keysExhausted: dead.size, totalKeys: keys.length, stillWithoutImages: remaining };
  }

  async suggest(q: string): Promise<{ images: string[]; source: string }> {
    const query = (q ?? '').trim();
    if (!query) return { images: [], source: 'none' };

    const google = await this.fromGoogle(query);
    if (google.length) return { images: google, source: 'google' };

    const off = await this.fromOpenFoodFacts(query);
    return { images: off, source: off.length ? 'openfoodfacts' : 'none' };
  }

  private async fromGoogle(query: string): Promise<string[]> {
    const key = process.env.GOOGLE_API_KEY;
    const cx  = process.env.GOOGLE_CSE_ID;
    if (!key || !cx) return [];
    try {
      const { data } = await axios.get('https://www.googleapis.com/customsearch/v1', {
        params: {
          key, cx, q: `${query} product packshot`,
          searchType: 'image', num: 10, safe: 'active',
          imgSize: 'large',
        },
        timeout: 8000,
      });
      return (data.items ?? [])
        .map((i: any) => i.link)
        .filter((u: string) => /^https:\/\//.test(u))
        .slice(0, 10);
    } catch (e: any) {
      console.warn('[image-suggest] google failed:', e?.response?.data?.error?.message ?? e?.message);
      return [];
    }
  }

  private async fromOpenFoodFacts(query: string): Promise<string[]> {
    try {
      const { data } = await axios.get('https://world.openfoodfacts.org/cgi/search.pl', {
        params: {
          search_terms: query, search_simple: 1, action: 'process',
          json: 1, page_size: 12, fields: 'image_front_url,image_url,product_name',
        },
        timeout: 8000,
        headers: { 'User-Agent': 'InstantKirana/1.0 (image suggestions)' },
      });
      const urls: string[] = (data.products ?? [])
        .map((p: any) => p.image_front_url || p.image_url)
        .filter(Boolean);
      return Array.from(new Set(urls)).slice(0, 10);
    } catch {
      return [];
    }
  }
}
