import { Router } from 'express';
import { asyncHandler, ValidationError, NotFoundError, ok } from '@kirana/common';
import { publish, TOPICS } from '@kirana/kafka-client';
import { redis, es } from './index';
import { Store } from './models';

export const storeRoutes = Router();

// ─── GET /stores — nearby stores ─────────────────────────
// Query: ?lat=&lng=&radius=5000&category=grocery
storeRoutes.get('/', asyncHandler(async (req, res) => {
  const { lat, lng, radius = '5000', category, open } = req.query as any;

  const filter: Record<string, any> = {};
  if (category) filter.category = category;
  if (open === 'true') filter.isOpen = true;

  let stores;
  if (lat && lng) {
    // Geospatial query: stores within radius meters
    stores = await Store.find({
      ...filter,
      location: {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
          $maxDistance: Number(radius),
        },
      },
    }).limit(50);
  } else {
    stores = await Store.find(filter).limit(50).sort({ rating: -1 });
  }

  // Also fetch online status from Redis (updated by store-owners in real time)
  const withStatus = await Promise.all(
    stores.map(async s => {
      const online = await redis.get(`store:online:${s.id}`);
      return { ...s.toObject(), isOpen: s.isOpen && online !== '0' };
    }),
  );

  res.json(ok({ stores: withStatus }));
}));

// ─── GET /stores/:id ──────────────────────────────────────
storeRoutes.get('/:id', asyncHandler(async (req, res) => {
  const cached = await redis.get(`store:${req.params.id}`);
  if (cached) return res.json(ok(JSON.parse(cached)));

  const store = await Store.findById(req.params.id);
  if (!store) throw new NotFoundError('Store');

  await redis.setEx(`store:${req.params.id}`, 300, JSON.stringify(store));
  res.json(ok(store));
}));

// ─── POST /stores — register store ───────────────────────
storeRoutes.post('/', asyncHandler(async (req, res) => {
  const { ownerId, name, phone, address, location } = req.body;
  if (!ownerId || !name || !phone || !location) {
    throw new ValidationError('ownerId, name, phone, location required');
  }

  const store = await Store.create({
    ownerId, name, phone, address,
    location: { type: 'Point', coordinates: [location.lng, location.lat] },
  });

  // Index in Elasticsearch for search
  await es.index({ index: 'stores', id: store.id, body: { name, area: address?.area, category: store.category, tags: store.tags } });

  res.status(201).json(ok(store));
}));

// ─── PATCH /stores/:id/status — toggle open/close ────────
storeRoutes.patch('/:id/status', asyncHandler(async (req, res) => {
  const { isOpen } = req.body;
  const store = await Store.findByIdAndUpdate(req.params.id, { isOpen }, { new: true });
  if (!store) throw new NotFoundError('Store');

  // Real-time key in Redis
  await redis.set(`store:online:${req.params.id}`, isOpen ? '1' : '0');
  await redis.del(`store:${req.params.id}`);

  await publish(TOPICS.STORE_STATUS_CHANGED, { storeId: req.params.id, isOpen, at: new Date().toISOString() });
  res.json(ok({ isOpen: store.isOpen }));
}));

// ─── GET /stores/search?q= ────────────────────────────────
storeRoutes.get('/search', asyncHandler(async (req, res) => {
  const { q } = req.query as any;
  if (!q?.trim()) return res.json(ok({ results: [] }));

  const result = await es.search({
    index: 'stores',
    body: {
      query: {
        multi_match: {
          query: q,
          fields: ['name^3', 'area^2', 'category', 'tags'],
          fuzziness: 'AUTO',
        },
      },
      size: 20,
    },
  });

  const ids = result.hits.hits.map((h: any) => h._id);
  const stores = await Store.find({ _id: { $in: ids } });
  res.json(ok({ results: stores }));
}));
