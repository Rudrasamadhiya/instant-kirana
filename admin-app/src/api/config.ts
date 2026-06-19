// Deployed microservice URLs
export const SERVICES = {
  AUTH:    'https://instant-kirana-auth-service.vercel.app',
  STORE:   'https://instant-kirana-store-service.vercel.app',
  PRODUCT: 'https://instant-kirana-product-service.vercel.app',
  ORDER:   'https://instant-kirana-backend-production.up.railway.app',
  MEDIA:   'https://instant-kirana-media-service.vercel.app',
} as const;

// Route prefix → service base URL
export function serviceForPath(path: string): string {
  if (path.startsWith('/auth'))      return SERVICES.AUTH;
  if (path.startsWith('/store'))     return SERVICES.STORE;
  if (path.startsWith('/campaigns')) return SERVICES.STORE;
  if (path.startsWith('/product'))   return SERVICES.PRODUCT;
  if (path.startsWith('/orders'))   return SERVICES.ORDER;
  if (path.startsWith('/media'))    return SERVICES.MEDIA;
  return SERVICES.ORDER; // fallback
}

// Legacy export kept for any remaining imports
export const API_URL = SERVICES.ORDER;
