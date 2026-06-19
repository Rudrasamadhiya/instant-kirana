import mongoose, { Schema, Document } from 'mongoose';

export interface IStore extends Document {
  ownerId: string;
  name: string;
  description?: string;
  banner?: string;
  logo?: string;
  category: string;
  isOpen: boolean;
  location: { type: 'Point'; coordinates: [number, number] }; // [lng, lat]
  address: { line1: string; area: string; city: string; pincode: string };
  phone: string;
  rating: number;
  ratingCount: number;
  eta: number; // minutes
  minOrder: number;
  distanceKm?: number; // virtual, set at query time
  openHours: { from: string; to: string }; // "09:00"
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const StoreSchema = new Schema<IStore>(
  {
    ownerId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: String,
    banner: String,
    logo: String,
    category: { type: String, default: 'grocery' },
    isOpen: { type: Boolean, default: false },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    address: {
      line1: String,
      area: String,
      city: String,
      pincode: String,
    },
    phone: { type: String, required: true },
    rating: { type: Number, default: 4.2 },
    ratingCount: { type: Number, default: 0 },
    eta: { type: Number, default: 22 },
    minOrder: { type: Number, default: 99 },
    openHours: { from: { type: String, default: '09:00' }, to: { type: String, default: '22:00' } },
    tags: [String],
  },
  { timestamps: true },
);

// Geospatial index for location queries
StoreSchema.index({ location: '2dsphere' });

export const Store = mongoose.model<IStore>('Store', StoreSchema);
