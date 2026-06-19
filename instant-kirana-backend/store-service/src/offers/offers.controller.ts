import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { OffersService } from './offers.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { AdminGuard } from '../common/admin.guard';
import { Offer } from './offer.entity';

@Controller('offers')
export class OffersController {
  constructor(private offers: OffersService) {}

  // ── Shop owner (kirana app) ────────────────────────────────────────────

  @Get('me')
  @UseGuards(JwtAuthGuard)
  listMine(@Request() req: any) {
    return this.offers.listMine(req.user.sub);
  }

  @Post('me')
  @UseGuards(JwtAuthGuard)
  createMine(@Request() req: any, @Body() dto: Partial<Offer>) {
    return this.offers.createForOwner(req.user.sub, dto);
  }

  @Patch('me/:id/toggle')
  @UseGuards(JwtAuthGuard)
  toggleMine(@Request() req: any, @Param('id') id: string, @Body('isActive') isActive: boolean) {
    return this.offers.toggleMine(req.user.sub, id, !!isActive);
  }

  @Delete('me/:id')
  @UseGuards(JwtAuthGuard)
  removeMine(@Request() req: any, @Param('id') id: string) {
    return this.offers.removeMine(req.user.sub, id);
  }

  // ── Admin (app-wide offers, e.g. paid by product companies) ────────────

  @Get('admin/all')
  @UseGuards(AdminGuard)
  listAll() {
    return this.offers.listAllAdmin();
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  createAdmin(@Body() dto: Partial<Offer>) {
    return this.offers.createAdmin(dto);
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  updateAdmin(@Param('id') id: string, @Body() dto: Partial<Offer>) {
    return this.offers.updateAdmin(id, dto);
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  removeAdmin(@Param('id') id: string) {
    return this.offers.removeAdmin(id);
  }

  // ── Customer-facing ─────────────────────────────────────────────────────

  /** Live offers for a shop page (the shop's own + app-wide). */
  @Get('store/:storeId')
  listForStore(@Param('storeId') storeId: string) {
    return this.offers.listForStore(storeId);
  }

  /** Pre-checkout estimate: ?code=&storeId=&subtotal=&productIds=a,b,c */
  @Get('validate')
  validate(
    @Query('code') code: string,
    @Query('storeId') storeId: string,
    @Query('subtotal') subtotal: string,
    @Query('productIds') productIds?: string,
  ) {
    return this.offers.validate(
      code, storeId, Number(subtotal) || 0,
      (productIds ?? '').split(',').filter(Boolean),
    );
  }
}
