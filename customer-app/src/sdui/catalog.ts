/**
 * Built-in catalog defaults — categories & banners the app ships with.
 * The server can REPLACE banners or ADD sections via /app-config (SDUI);
 * these are the offline-safe fallbacks.
 */
import type { IconName } from '../ui/Icon';
import type { PastelKey, GradientKey } from '../theme';
import type { PosterKey } from './posters';
import type { AdId } from '../i18n/ads';

export type Category = { k: string; icon: IconName; tint: PastelKey; q: string; hint?: string };

export const CATEGORIES: Category[] = [
  { k: 'Vegetables',         icon: 'carrot',    tint: 'sage',   q: 'vegetables', hint: 'Farm-fresh daily' },
  { k: 'Fruits',             icon: 'apple',     tint: 'clay',   q: 'fruits',     hint: 'Seasonal picks' },
  { k: 'Dairy & Eggs',       icon: 'milk',      tint: 'butter', q: 'milk',       hint: 'Milk, paneer, curd' },
  { k: 'Atta, Rice & Dal',   icon: 'rice',      tint: 'sand',   q: 'atta',       hint: 'Staples & grains' },
  { k: 'Oil & Ghee',         icon: 'oil',       tint: 'honey',  q: 'oil',        hint: 'Cooking essentials' },
  { k: 'Masala & Spices',    icon: 'spice',     tint: 'clay',   q: 'masala',     hint: 'Whole & ground' },
  { k: 'Bakery',             icon: 'bread',     tint: 'lemon',  q: 'bread',      hint: 'Bread & buns' },
  { k: 'Snacks & Namkeen',   icon: 'cookie',    tint: 'butter', q: 'snacks',     hint: 'Chai-time treats' },
  { k: 'Sweets & Chocolate', icon: 'chocolate', tint: 'clay',   q: 'chocolate',  hint: 'Mithai & more' },
  { k: 'Beverages',          icon: 'cup',       tint: 'mist',   q: 'tea',        hint: 'Tea, coffee, juice' },
  { k: 'Ice Cream & Frozen', icon: 'icecream',  tint: 'mist',   q: 'ice cream',  hint: 'Cold & creamy' },
  { k: 'Personal Care',      icon: 'soap',      tint: 'moss',   q: 'soap',       hint: 'Soap & essentials' },
  { k: 'Baby Care',          icon: 'baby',      tint: 'lemon',  q: 'baby',       hint: 'For the little one' },
  { k: 'Home Cleaning',      icon: 'broom',     tint: 'sage',   q: 'detergent',  hint: 'Sparkling clean' },
  { k: 'Pooja Essentials',   icon: 'diya',      tint: 'honey',  q: 'agarbatti',  hint: 'Diya, agarbatti' },
  { k: 'Pet Care',           icon: 'paw',       tint: 'sand',   q: 'pet food',   hint: 'Treats & food' },
];

export type Banner = {
  tag: string; title: string; sub?: string;
  emoji?: string; icon?: IconName; colors?: [string, string]; searchQuery?: string;
  poster?: PosterKey;   // full-bleed bundled poster image (overrides the gradient card)
  image?: string;       // remote full-bleed poster URL (server-driven; overrides poster)
  festId?: string;      // bundled festival poster id (from the occasion calendar)
};

// Full-bleed image posters ship as the default carousel — designed creatives,
// not gradient text cards. Server can replace these with its own `image` URLs.
export const DEFAULT_BANNERS: Banner[] = [
  { tag: 'FIRST ORDER',  title: 'Free delivery',   poster: 'free-delivery' },
  { tag: 'EVERYDAY',     title: '₹9 sugar',        poster: 'sugar-9',      searchQuery: 'sugar' },
  { tag: 'FAST',         title: 'Groceries in 10 min', poster: 'ten-min' },
  { tag: 'SAVE',         title: '5% below MRP',    poster: 'below-mrp' },
  { tag: 'REFER & EARN', title: '₹50 in wallet',   poster: 'refer-earn' },
];

// ── Default video-ad reel (5 clips, with sound) ──────────────────────────────
// Royalty-free sample MP4s from Google's public test bucket — swap these for
// real brand creatives by pushing a `videoReel` section from the server.
export type AdClip = {
  id?: AdId;            // links to localized copy in i18n/ads.ts
  uri: string; poster?: string; brand?: string; tag?: string;
  title: string; sub?: string; cta?: string; tint?: GradientKey; searchQuery?: string;
};

const SAMPLE = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample';

// Text below is the English fallback; the reel swaps in localized copy by `id`.
export const DEFAULT_AD_CLIPS: AdClip[] = [
  { id: 'veg', uri: `${SAMPLE}/BigBuckBunny.mp4`,     poster: `${SAMPLE}/images/BigBuckBunny.jpg`,
    brand: 'FARM FRESH', tag: 'UP TO 40% OFF', title: 'Sabzi, fresh off the farm',
    sub: 'Picked at sunrise, at your door by noon', cta: 'Shop vegetables', tint: 'meadow', searchQuery: 'vegetables' },
  { id: 'dairy', uri: `${SAMPLE}/ElephantsDream.mp4`,   poster: `${SAMPLE}/images/ElephantsDream.jpg`,
    brand: 'DAILY DAIRY', tag: 'BUY 1 GET 1', title: 'Milk, dahi & paneer — fresh daily',
    sub: 'Chilled this morning, delivered to you', cta: 'Shop dairy', tint: 'haldi', searchQuery: 'milk' },
  { id: 'snacks', uri: `${SAMPLE}/ForBiggerBlazes.mp4`,  poster: `${SAMPLE}/images/ForBiggerBlazes.jpg`,
    brand: 'CHAI TIME', tag: 'COMBO DEALS', title: 'Crunch for every chai break',
    sub: 'Namkeen, biscuits & more — sorted', cta: 'Shop snacks', tint: 'honeyed', searchQuery: 'snacks' },
  { id: 'staples', uri: `${SAMPLE}/ForBiggerEscapes.mp4`, poster: `${SAMPLE}/images/ForBiggerEscapes.jpg`,
    brand: 'PANTRY', tag: 'FLAT ₹50 OFF', title: 'Atta, rice & dal, stocked up',
    sub: 'Everyday staples that go the distance', cta: 'Shop staples', tint: 'sage', searchQuery: 'atta' },
  { id: 'frozen', uri: `${SAMPLE}/ForBiggerFun.mp4`,     poster: `${SAMPLE}/images/ForBiggerFun.jpg`,
    brand: 'COOL DOWN', tag: 'NEW', title: 'Ice cream, before it melts',
    sub: 'Cold, creamy, at your door in minutes', cta: 'Shop frozen', tint: 'dawn', searchQuery: 'ice cream' },
];
