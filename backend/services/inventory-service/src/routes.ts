import { Router } from 'express';
import { asyncHandler, ValidationError, NotFoundError, ok } from '@kirana/common';
import Product from './models';
import { redis, es } from './index';

export const inventoryRoutes = Router();

// ─── GET /inventory/stores/:storeId/products ──────────────
inventoryRoutes.get('/stores/:storeId/products', asyncHandler(async (req, res) => {
  const { storeId } = req.params;
  const { category, available, q, page = '1', limit = '50' } = req.query as any;

  // Full-text search via Elasticsearch if query present
  if (q?.trim()) {
    const result = await es.search({
      index: 'products',
      body: {
        query: {
          bool: {
            must: [{ term: { storeId } }, { multi_match: { query: q, fields: ['name^3', 'tags'], fuzziness: 'AUTO' } }],
          },
        },
        size: 50,
      },
    });
    const ids = result.hits.hits.map((h: any) => h._id);
    const products = await Product.find({ _id: { $in: ids } });
    return res.json(ok({ products }));
  }

  const filter: any = { storeId };
  if (category) filter.category = category;
  if (available === 'true') filter.isAvailable = true;

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).skip(skip).limit(Number(limit)).sort({ name: 1 }),
    Product.countDocuments(filter),
  ]);

  res.json(ok({ products, total, page: Number(page), limit: Number(limit) }));
}));

// ─── POST /inventory/stores/:storeId/products ─────────────
inventoryRoutes.post('/stores/:storeId/products', asyncHandler(async (req, res) => {
  const { storeId } = req.params;
  const { name, category, unit, price, mrp, stock, image, barcode, tags } = req.body;

  if (!name || !category || !price) {
    throw new ValidationError('name, category, price are required');
  }

  const product = await Product.create({ storeId, name, category, unit, price, mrp: mrp ?? price, stock: stock ?? 0, image, barcode, tags: tags ?? [] });

  // Index in Elasticsearch
  await es.index({ index: 'products', id: product.id, body: { storeId, name, category, tags: product.tags } });

  res.status(201).json(ok(product));
}));

// ─── PATCH /inventory/stores/:storeId/products/:productId ─
inventoryRoutes.patch('/stores/:storeId/products/:productId', asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const updates = req.body;

  const product = await Product.findByIdAndUpdate(productId, updates, { new: true, runValidators: true });
  if (!product) throw new NotFoundError('Product');

  // Invalidate listing cache
  await redis.del(`inv:${req.params.storeId}:list`);

  res.json(ok(product));
}));

// ─── DELETE /inventory/stores/:storeId/products/:productId ─
inventoryRoutes.delete('/stores/:storeId/products/:productId', asyncHandler(async (req, res) => {
  const { productId, storeId } = req.params;
  const product = await Product.findOneAndDelete({ _id: productId, storeId });
  if (!product) throw new NotFoundError('Product');

  await es.delete({ index: 'products', id: productId }).catch(() => {});
  await redis.del(`inv:${storeId}:list`);

  res.json(ok({ deleted: true }));
}));

// ─── GET /inventory/stores/:storeId/stats ─────────────────
inventoryRoutes.get('/stores/:storeId/stats', asyncHandler(async (req, res) => {
  const { storeId } = req.params;

  const [total, lowStock, outOfStock] = await Promise.all([
    Product.countDocuments({ storeId }),
    Product.countDocuments({ storeId, stock: { $gt: 0, $lte: 5 } }),
    Product.countDocuments({ storeId, stock: 0 }),
  ]);

  res.json(ok({ total, inStock: total - lowStock - outOfStock, lowStock, outOfStock }));
}));
