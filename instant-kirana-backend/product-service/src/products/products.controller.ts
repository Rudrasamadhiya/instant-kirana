import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request, Header,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { AdminGuard } from '../common/admin.guard';
import { CreateProductDto } from './dto/create-product.dto';

@Controller('products')
// No class-level guard — public search is open, owner routes guard individually.
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  /**
   * Global product search — public, no auth needed.
   * GET /products/search?q=milk
   */
  @Get('search')
  // Vercel edge + client cache: repeat queries served without hitting the function
  @Header('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120')
  searchProducts(
    @Query('q') q: string,
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
  ) {
    return this.productsService.searchProducts(
      q || '',
      lat !== undefined ? Number(lat) : undefined,
      lng !== undefined ? Number(lng) : undefined,
    );
  }

  // ── Shared master catalog ──────────────────────────────────────────────
  // One shop adds "Amul Taaza 500 ml" once → every other shop finds it here.

  /** GET /products/catalog/search?q=amul milk&state=Madhya Pradesh → { items, groups } */
  @Get('catalog/search')
  @UseGuards(JwtAuthGuard)
  searchCatalog(@Query('q') q: string, @Query('state') state?: string) {
    return this.productsService.searchCatalog(q || '', state);
  }

  /** GET /products/catalog/images?q=amul taaza 500ml → { images, source } */
  @Get('catalog/images')
  @UseGuards(JwtAuthGuard)
  suggestImages(@Query('q') q: string) {
    return this.productsService.suggestImages(q || '');
  }

  /** Admin bulk import — used by the catalog-importer tool (x-admin-key). */
  @Post('catalog/admin/bulk')
  @UseGuards(AdminGuard)
  bulkImport(@Body('items') items: any[]) {
    return this.productsService.bulkImportCatalog(items);
  }

  @Get('catalog/admin/stats')
  @UseGuards(AdminGuard)
  catalogStats() {
    return this.productsService.catalogStats();
  }

  /**
   * Auto image-fill — called by cron-job.org every 30 min (x-admin-key).
   * GET /products/catalog/admin/image-fill?batch=15
   */
  @Get('catalog/admin/image-fill')
  @UseGuards(AdminGuard)
  imageFill(@Query('batch') batch?: string) {
    return this.productsService.fillImages(Math.min(Number(batch) || 15, 30));
  }

  /**
   * List a shop's catalog — PUBLIC so customers can browse without signing in
   * (same as /products/search). Owner-only writes below stay guarded.
   * GET /products?storeId=
   */
  @Get()
  findAll(@Query('storeId') storeId: string) {
    return this.productsService.findAll(storeId);
  }

  @Get('low-stock')
  @UseGuards(JwtAuthGuard)
  getLowStock(@Query('storeId') storeId: string) {
    return this.productsService.getLowStock(storeId);
  }

  /** Distinct categories for a shop — PUBLIC (customer filter bar). */
  @Get('categories')
  getCategories(@Query('storeId') storeId: string) {
    return this.productsService.getCategories(storeId);
  }

  @Get('barcode/:code')
  @UseGuards(JwtAuthGuard)
  findByBarcode(@Param('code') code: string, @Query('storeId') storeId: string) {
    return this.productsService.findByBarcode(code, storeId);
  }

  /** Single product details — PUBLIC (customer product page). */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateProductDto, @Request() req: any) {
    // Owners can only ever create products in their OWN store
    if (req.user.storeId) dto.storeId = req.user.storeId;
    return this.productsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() dto: Partial<CreateProductDto>, @Request() req: any) {
    return this.productsService.update(id, dto, req.user.storeId);
  }

  @Patch(':id/stock')
  @UseGuards(JwtAuthGuard)
  updateStock(@Param('id') id: string, @Body('stockQty') qty: number, @Request() req: any) {
    return this.productsService.update(id, { stockQty: qty }, req.user.storeId);
  }

  @Patch(':id/toggle')
  @UseGuards(JwtAuthGuard)
  toggleStock(@Param('id') id: string, @Body('inStock') inStock: boolean, @Request() req: any) {
    return this.productsService.toggleStock(id, inStock, req.user.storeId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @Request() req: any) {
    return this.productsService.remove(id, req.user.storeId);
  }
}
