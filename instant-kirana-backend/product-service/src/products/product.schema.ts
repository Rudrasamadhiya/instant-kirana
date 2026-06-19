import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Product extends Document {
  @Prop({ required: true }) storeId: string;
  @Prop({ required: true }) name: string;
  @Prop() nameHindi: string;
  @Prop() brand: string;
  @Prop() category: string;
  @Prop({ required: true }) price: number;
  @Prop() mrp: number;
  /** Pack size, e.g. "500 ml" — `unit` kept in sync for old clients. */
  @Prop() size: string;
  @Prop() unit: string;
  @Prop() description: string;
  @Prop() imageUrl: string;
  @Prop({ type: [String], default: [] }) images: string[];
  @Prop({ index: true }) barcode: string;
  /** Link back to the shared catalog entry this came from. */
  @Prop() catalogId: string;
  @Prop({ default: true }) inStock: boolean;
  @Prop({ default: 0 }) stockQty: number;
  @Prop({ default: 5 }) lowStockThreshold: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ storeId: 1 });
ProductSchema.index({ storeId: 1, category: 1 });
ProductSchema.index({ storeId: 1, inStock: 1 });
// Global customer search — text index ranks by relevance; compound covers the regex fallback
ProductSchema.index(
  { name: 'text', nameHindi: 'text', brand: 'text', category: 'text' },
  { weights: { name: 10, brand: 5, nameHindi: 5, category: 1 } },
);
ProductSchema.index({ inStock: 1, name: 1 });
