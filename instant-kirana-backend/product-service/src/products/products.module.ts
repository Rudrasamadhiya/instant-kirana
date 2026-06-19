import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { BarcodeService } from './barcode.service';
import { CatalogService } from './catalog.service';
import { ImageSuggestService } from './image-suggest.service';
import { Product, ProductSchema } from './product.schema';
import { CatalogProduct, CatalogProductSchema } from './catalog.schema';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { AdminGuard } from '../common/admin.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: CatalogProduct.name, schema: CatalogProductSchema },
    ]),
    JwtModule.register({ secret: process.env.JWT_SECRET || 'secret' }),
  ],
  controllers: [ProductsController],
  providers: [ProductsService, BarcodeService, CatalogService, ImageSuggestService, JwtAuthGuard, AdminGuard],
})
export class ProductsModule {}
