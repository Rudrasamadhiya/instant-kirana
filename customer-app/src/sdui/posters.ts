/**
 * Bundled promo poster images (full-bleed banners shown in the home carousel).
 *
 * These are original Instant Kirana creatives in the Haldi & Sage palette —
 * referenced by key so the server can pick which bundled poster to show, or
 * override with a remote `image` URL via the SDUI banner payload.
 *
 * To add/replace art: drop a PNG in assets/posters/ and map its key here.
 */
import { ImageSourcePropType } from 'react-native';

export type PosterKey =
  | 'free-delivery'
  | 'sugar-9'
  | 'ten-min'
  | 'below-mrp'
  | 'refer-earn';

export const POSTERS: Record<PosterKey, ImageSourcePropType> = {
  'free-delivery': require('../../assets/posters/free-delivery.png'),
  'sugar-9':       require('../../assets/posters/sugar-9.png'),
  'ten-min':       require('../../assets/posters/ten-min.png'),
  'below-mrp':     require('../../assets/posters/below-mrp.png'),
  'refer-earn':    require('../../assets/posters/refer-earn.png'),
};

/** Native aspect ratio of the poster art (width / height) = 1100 / 560. */
export const POSTER_ASPECT = 1100 / 560;
