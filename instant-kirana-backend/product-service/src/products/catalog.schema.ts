import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/**
 * Master product catalog — SHARED across all shops.
 *
 * The first owner who adds "Amul Taaza 500 ml" creates a catalog entry;
 * every other shop then finds it by search and adds it to their inventory
 * in one tap (only setting their own price & stock). Nobody types the same
 * product twice.
 */
@Schema({ timestamps: true })
export class CatalogProduct extends Document {
  @Prop({ required: true }) name: string;        // "Taaza Toned Milk"
  @Prop() nameHindi: string;
  @Prop({ default: '' }) brand: string;          // "Amul"
  @Prop({ default: 'Grocery' }) category: string;
  @Prop({ default: '' }) size: string;           // "500 ml", "1 L", "250 g"
  @Prop() unit: string;                          // legacy alias of size
  @Prop({ index: true }) barcode: string;
  @Prop() imageUrl: string;                      // primary image (our storage)
  @Prop({ type: [String], default: [] }) images: string[];
  @Prop() suggestedMrp: number;                  // typical MRP, owner can override
  /** Region code where this brand dominates (MP, KA, MH…) — 'ALL' = national.
   *  Shops in that state see these products FIRST in catalog search. */
  @Prop({ default: 'ALL', index: true }) region: string;
  @Prop({ default: 0 }) usageCount: number;      // how many shops stock it
  @Prop() createdByStoreId: string;
}

export const CatalogProductSchema = SchemaFactory.createForClass(CatalogProduct);
CatalogProductSchema.index({ name: 'text', brand: 'text', nameHindi: 'text' });
CatalogProductSchema.index({ brand: 1, name: 1, size: 1 }, { unique: false });
