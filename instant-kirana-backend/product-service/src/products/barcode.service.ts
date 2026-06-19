import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class BarcodeService {
  async lookup(barcode: string) {
    try {
      const { data } = await axios.get(
        `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
        { timeout: 5000 },
      );
      if (data.status !== 1) return null;
      const p = data.product;
      return {
        name: p.product_name_en || p.product_name || '',
        brand: p.brands || '',
        category: p.categories_tags?.[0]?.replace('en:', '') || '',
        mrp: null,
        imageUrl: p.image_front_url || p.image_url || null,
        barcode,
      };
    } catch {
      return null;
    }
  }
}
