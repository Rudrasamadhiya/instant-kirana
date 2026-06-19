import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Redis } from '@upstash/redis';
import { Product } from './product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { BarcodeService } from './barcode.service';
import { CatalogService } from './catalog.service';
import { ImageSuggestService } from './image-suggest.service';

@Injectable()
export class ProductsService {
  private redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
    private barcodeService: BarcodeService,
    private catalogService: CatalogService,
    private imageSuggest: ImageSuggestService,
  ) {}

  private withId(doc: any) {
    if (!doc) return doc;
    return { ...doc, id: doc._id?.toString?.() ?? doc._id };
  }

  // ── Shared catalog ────────────────────────────────────────────────────────

  searchCatalog(q: string, state?: string) {
    return this.catalogService.search(q, state);
  }

  suggestImages(q: string) {
    return this.imageSuggest.suggest(q);
  }

  bulkImportCatalog(items: any[]) {
    return this.catalogService.bulkImport(items);
  }

  fillImages(batch: number) {
    return this.imageSuggest.fillImages(batch);
  }

  catalogStats() {
    return this.catalogService.stats();
  }

  // ── Store inventory ───────────────────────────────────────────────────────

  async findAll(storeId: string) {
    const cached = await this.redis.get(`store:products:${storeId}`);
    if (cached) {
      const arr = typeof cached === 'string' ? JSON.parse(cached) : cached;
      return Array.isArray(arr) ? arr : arr;
    }
    const products = await this.productModel.find({ storeId }).lean();
    const result = products.map(p => this.withId(p));
    await this.redis.set(`store:products:${storeId}`, JSON.stringify(result), { ex: 1800 });
    return result;
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid product ID');
    const product = await this.productModel.findById(id).lean();
    if (!product) throw new NotFoundException('Product not found');
    return this.withId(product);
  }

  async create(dto: CreateProductDto) {
    const size = dto.size ?? dto.unit ?? '';

    // Adding straight from the catalog → copy its details + image
    if (dto.catalogId) {
      const cat = await this.catalogService.findById(dto.catalogId).catch(() => null);
      if (cat) {
        dto.name = dto.name || cat.name;
        dto.brand = dto.brand ?? cat.brand;
        dto.category = dto.category ?? cat.category;
        dto.imageUrl = dto.imageUrl ?? cat.imageUrl;
        dto.images = dto.images?.length ? dto.images : (cat.images ?? []);
        dto.mrp = dto.mrp ?? cat.suggestedMrp ?? undefined;
        dto.size = dto.size || cat.size;
        await this.catalogService.bumpUsage(dto.catalogId);
      }
    }

    const created = await this.productModel.create({
      ...dto,
      size: dto.size ?? size,
      unit: dto.unit ?? dto.size ?? size, // keep old clients working
    });
    const product = created; // keep reference for catalog back-fill below
    await this.redis.del(`store:products:${dto.storeId}`);

    // Grow the shared catalog with new (branded) products — never blocks
    if (!dto.catalogId && dto.addToCatalog !== false) {
      this.catalogService.upsertFromProduct({
        name: dto.name, nameHindi: dto.nameHindi, brand: dto.brand,
        category: dto.category, size: dto.size ?? size, barcode: dto.barcode,
        imageUrl: dto.imageUrl, images: dto.images, mrp: dto.mrp,
        storeId: dto.storeId,
      }).then(async (cat) => {
        if (cat?.id) await this.productModel.updateOne(
          { _id: product._id }, { catalogId: cat.id },
        ).catch(() => null);
      });
    }

    return this.withId(product.toObject());
  }

  /** Throws unless the product belongs to the calling owner's store. */
  private async ownedProduct(id: string, storeId?: string) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid product ID');
    const product = await this.productModel.findById(id);
    if (!product) throw new NotFoundException('Product not found');
    if (storeId && product.storeId !== storeId)
      throw new ForbiddenException('This product belongs to another store');
    return product;
  }

  async update(id: string, dto: Partial<CreateProductDto>, storeId?: string) {
    const product = await this.ownedProduct(id, storeId);
    delete (dto as any).storeId; // can't move a product to another store
    if (dto.size && !dto.unit) dto.unit = dto.size;
    Object.assign(product, dto);
    await product.save();
    await this.redis.del(`store:products:${product.storeId}`);
    return this.withId(product.toObject());
  }

  async updateStock(id: string, stockQty: number, storeId?: string) {
    return this.update(id, { stockQty }, storeId);
  }

  async toggleStock(id: string, inStock: boolean, storeId?: string) {
    const product = await this.ownedProduct(id, storeId);
    product.inStock = inStock;
    await product.save();
    await this.redis.del(`store:products:${product.storeId}`);
    return this.withId(product.toObject());
  }

  async remove(id: string, storeId?: string) {
    const product = await this.ownedProduct(id, storeId);
    await product.deleteOne();
    await this.redis.del(`store:products:${product.storeId}`);
    return { message: 'Product deleted' };
  }

  async findByBarcode(barcode: string, storeId?: string) {
    // Check store's own catalogue first
    if (storeId) {
      const own = await this.productModel.findOne({ barcode, storeId });
      if (own) return own;
    }
    // Fall back to Open Food Facts
    return this.barcodeService.lookup(barcode);
  }

  async getLowStock(storeId: string) {
    return this.productModel.find({
      storeId,
      $expr: { $lte: ['$stockQty', '$lowStockThreshold'] },
    });
  }

  async getCategories(storeId: string) {
    return this.productModel.distinct('category', { storeId });
  }

  /**
   * Global product search across all stores — powers the customer Search screen.
   *
   * With ?lat=&lng= each result carries its shop's info (name, distance, ETA,
   * min order, open/closed) and results are ranked the way a shopper thinks:
   * open shops first → nearest first → cheapest first.
   */
  async searchProducts(q: string, lat?: number, lng?: number) {
    const query = q?.trim();
    if (!query) return { products: [] };

    // Whole-response cache: same query + ~1km geo bucket → instant repeat answers
    const geoKey = Number.isFinite(lat) && Number.isFinite(lng)
      ? `${lat!.toFixed(2)},${lng!.toFixed(2)}` : 'none';
    const cacheKey = `search:${query.toLowerCase()}:${geoKey}`;
    try {
      const hit = await this.redis.get(cacheKey);
      if (hit) return typeof hit === 'string' ? JSON.parse(hit) : hit;
    } catch { /* cache is best-effort */ }

    // Fields the Search screen actually renders — smaller payload, faster wire time
    const fields = 'storeId name nameHindi brand category price mrp size unit imageUrl inStock';
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');

    // Run product lookup AND store lookup in parallel (was sequential)
    const [products, storeMap] = await Promise.all([
      (async () => {
        // 1st pass: indexed $text search — fast and relevance-ranked
        let docs = await this.productModel
          .find({ inStock: true, $text: { $search: query } }, { score: { $meta: 'textScore' } })
          .select(fields)
          .sort({ score: { $meta: 'textScore' } })
          .limit(80)
          .lean()
          .catch(() => [] as any[]);
        // Fallback: substring regex (covers partial words the text index misses)
        if (!docs.length) {
          docs = await this.productModel
            .find({
              inStock: true,
              $or: [{ name: regex }, { nameHindi: regex }, { brand: regex }, { category: regex }],
            })
            .select(fields)
            .limit(80)
            .lean();
        }
        return docs;
      })(),
      this.fetchStores(lat, lng),
    ]);
    const enriched = (products as any[]).map(p => {
      const store = storeMap.get(p.storeId) ?? null;
      return { ...this.withId(p), store };
    })
    // Only show products from approved (visible) stores when we know them
    .filter(p => storeMap.size === 0 || p.store);

    enriched.sort((a: any, b: any) => {
      const ao = a.store?.isOpen ? 0 : 1, bo = b.store?.isOpen ? 0 : 1;
      if (ao !== bo) return ao - bo;                              // open shops first
      const ad = a.store?.distanceKm ?? Infinity, bd = b.store?.distanceKm ?? Infinity;
      if (ad !== bd) return ad - bd;                              // nearest first
      return (a.price ?? Infinity) - (b.price ?? Infinity);       // cheapest first
    });

    const result = { products: enriched.slice(0, 40) };
    // 90 s TTL: snappy repeats without serving stale stock for long
    this.redis.set(cacheKey, JSON.stringify(result), { ex: 90 }).catch(() => null);
    return result;
  }

  /** Store info (with live distance when lat/lng given), cached for 60 s. */
  private async fetchStores(lat?: number, lng?: number): Promise<Map<string, any>> {
    const base = process.env.STORE_SERVICE_URL || 'https://instant-kirana-store-service.vercel.app';
    const hasLoc = Number.isFinite(lat) && Number.isFinite(lng);
    const cacheKey = hasLoc
      ? `stores:geo:${lat!.toFixed(2)},${lng!.toFixed(2)}`
      : 'stores:geo:none';
    try {
      const cached = await this.redis.get(cacheKey);
      const list = cached
        ? (typeof cached === 'string' ? JSON.parse(cached) : cached)
        : await (async () => {
            const axios = (await import('axios')).default;
            const { data } = await axios.get(`${base}/stores`, {
              params: hasLoc ? { lat, lng } : undefined, timeout: 8000,
            });
            const stores = data?.stores ?? [];
            await this.redis.set(cacheKey, JSON.stringify(stores), { ex: 60 });
            return stores;
          })();
      const map = new Map<string, any>();
      for (const s of list) {
        map.set(s.id, {
          id: s.id, name: s.name, area: s.area, city: s.city,
          distanceKm: s.distanceKm ?? null, eta: s.eta ?? null,
          minOrder: s.minOrder ?? null, isOpen: !!s.isOpen, rating: s.rating ?? null,
        });
      }
      return map;
    } catch {
      return new Map(); // store info is an enhancement, never a blocker
    }
  }
}
