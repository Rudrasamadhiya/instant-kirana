import { Injectable, BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { FirebaseStorageService } from './firebase-storage.service';

const ALLOWED  = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class MediaService {
  constructor(private storage: FirebaseStorageService) {}

  async uploadProduct(storeId: string, file: Express.Multer.File) {
    this.validate(file);
    const buffer = await sharp(file.buffer)
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    const path = `products/${storeId}/${uuidv4()}.webp`;
    const url  = await this.storage.upload(path, buffer);
    return { url, path };
  }

  async uploadStore(storeId: string, file: Express.Multer.File) {
    this.validate(file);
    const buffer = await sharp(file.buffer)
      .resize(1200, 400, { fit: 'cover' })
      .webp({ quality: 80 })
      .toBuffer();
    const path = `stores/${storeId}/${uuidv4()}.webp`;
    const url  = await this.storage.upload(path, buffer);
    return { url, path };
  }

  async upload(file: Express.Multer.File) {
    this.validate(file);
    const buffer = await sharp(file.buffer)
      .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    const path = `misc/${uuidv4()}.webp`;
    const url  = await this.storage.upload(path, buffer);
    return { url, path };
  }

  async deleteImage(path: string) {
    await this.storage.delete(path);
    return { message: 'Image deleted', path };
  }

  /**
   * Download a suggested image by URL, re-encode to webp, store it in OUR
   * Firebase storage. Used by the Add Product image suggestions flow.
   */
  async importProductFromUrl(storeId: string, url: string) {
    if (!url || !/^https?:\/\//i.test(url))
      throw new BadRequestException('A valid image URL is required');

    let res;
    try {
      res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 12000,
        maxContentLength: 8 * 1024 * 1024, // 8 MB hard cap
        headers: { 'User-Agent': 'Mozilla/5.0 (InstantKirana image import)' },
      });
    } catch {
      throw new BadRequestException('Could not download that image — pick another one');
    }

    let buffer: Buffer;
    try {
      // sharp also validates it's really an image, whatever the server claimed
      buffer = await sharp(Buffer.from(res.data))
        .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
    } catch {
      throw new BadRequestException('That URL is not a usable image — pick another one');
    }

    const path = `products/${storeId}/${uuidv4()}.webp`;
    const publicUrl = await this.storage.upload(path, buffer);
    return { url: publicUrl, path };
  }

  private validate(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided');
    if (!ALLOWED.includes(file.mimetype))
      throw new BadRequestException('Only JPEG, PNG, and WebP are allowed');
    if (file.size > MAX_SIZE)
      throw new BadRequestException('File exceeds 5MB limit');
  }
}
