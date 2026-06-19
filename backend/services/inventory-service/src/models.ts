import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  storeId: string;
  name: string;
  description?: string;
  category: string;
  unit: string; // "500g", "1L", "1 pc"
  price: number;
  mrp: number;
  image?: string;
  stock: number;
  isAvailable: boolean;
  barcode?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    storeId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: String,
    category: { type: String, required: true },
    unit: { type: String, default: '1 pc' },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    image: String,
    stock: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    barcode: { type: String, index: true, sparse: true },
    tags: [String],
  },
  { timestamps: true },
);

ProductSchema.index({ storeId: 1, category: 1 });
ProductSchema.index({ name: 'text', tags: 'text' }); // Full-text index

export default mongoose.model<IProduct>('Product', ProductSchema);
