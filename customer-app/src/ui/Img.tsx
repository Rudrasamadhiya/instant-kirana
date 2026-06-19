import React, { memo, useState } from 'react';
import { Image, ImageStyle, StyleProp, View } from 'react-native';
import { colors } from '../theme';

/**
 * Fast image pipeline — no native deps needed.
 *
 * thumb(url, w) rewrites any remote image through the wsrv.nl image CDN:
 *   • resized server-side to the exact width the UI needs (a 150 px card
 *     no longer downloads a 2 MB original)
 *   • re-encoded as WebP (~30% smaller than JPEG)
 *   • served from a global edge cache with long-lived Cache-Control,
 *     so the OS HTTP cache makes repeat views instant.
 */
export function thumb(url?: string | null, w = 300): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('data:') || url.startsWith('file:') || url.includes('wsrv.nl')) return url;
  if (!/^https?:\/\//i.test(url)) return url;
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${w}&output=webp&q=72&il`;
}

type Props = {
  uri?: string | null;
  /** CSS width the image is displayed at — used to size the CDN thumbnail. */
  width?: number;
  style?: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
};

/** Drop-in <Image> replacement: CDN thumbnail + placeholder + original-URL fallback. */
const Img = memo(function Img({ uri, width = 300, style, resizeMode = 'cover' }: Props) {
  const [failed, setFailed] = useState(false);
  const src = failed ? uri ?? undefined : thumb(uri, width);
  if (!src) return <View style={[{ backgroundColor: colors.inkBg }, style as any]} />;
  return (
    <Image
      source={{ uri: src }}
      style={style}
      resizeMode={resizeMode}
      // If the CDN proxy ever hiccups, fall back to the original URL
      onError={() => !failed && setFailed(true)}
      // Android: fade-in handled by HTTP cache; keep decode off the JS thread
      fadeDuration={150}
    />
  );
});

export default Img;
