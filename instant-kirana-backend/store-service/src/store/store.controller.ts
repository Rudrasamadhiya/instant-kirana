import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards,
  Request, ForbiddenException,
} from '@nestjs/common';
import { StoreService } from './store.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { AdminGuard } from '../common/admin.guard';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

@Controller('stores')
// NOTE: No class-level guard — public routes are open, owner routes apply
//       @UseGuards(JwtAuthGuard) individually below.
export class StoreController {
  constructor(private storeService: StoreService) {}

  // ── Admin verification (x-admin-key header) ─────────────────────────────

  @Get('admin/pending')
  @UseGuards(AdminGuard)
  adminPending() {
    return this.storeService.listPending();
  }

  @Get('admin/all')
  @UseGuards(AdminGuard)
  adminAll() {
    return this.storeService.listAllForAdmin();
  }

  @Patch('admin/:id/approve')
  @UseGuards(AdminGuard)
  adminApprove(@Param('id') id: string) {
    return this.storeService.approve(id);
  }

  @Patch('admin/:id/reject')
  @UseGuards(AdminGuard)
  adminReject(@Param('id') id: string, @Body('reason') reason: string) {
    return this.storeService.rejectStore(id, reason);
  }

  // ── Owner-only static routes FIRST (must precede :id wildcard) ─────────────

  /** Fetch the authenticated owner's own store. */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMyStore(@Request() req: any) {
    return this.storeService.getMyStore(req.user.sub);
  }

  /** Earnings / order stats for the authenticated owner. */
  @Get('me/stats')
  @UseGuards(JwtAuthGuard)
  getStats(@Request() req: any) {
    return this.storeService.getStats(req.user.sub);
  }

  // ── Delivery boys (owner-managed) ─────────────────────────────────────────

  @Get('me/delivery-boys')
  @UseGuards(JwtAuthGuard)
  listDeliveryBoys(@Request() req: any) {
    return this.storeService.listDeliveryBoys(req.user.sub);
  }

  @Post('me/delivery-boys')
  @UseGuards(JwtAuthGuard)
  addDeliveryBoy(
    @Request() req: any,
    @Body() body: { name: string; phone: string; vehicle?: string },
  ) {
    return this.storeService.addDeliveryBoy(req.user.sub, body);
  }

  @Delete('me/delivery-boys/:boyId')
  @UseGuards(JwtAuthGuard)
  removeDeliveryBoy(@Request() req: any, @Param('boyId') boyId: string) {
    return this.storeService.removeDeliveryBoy(req.user.sub, boyId);
  }

  // ── Delivery app (delivery_boy role) ──────────────────────────────────────

  /** Delivery partner's own profile + the store they work for. */
  @Get('delivery-boys/me')
  @UseGuards(JwtAuthGuard)
  deliveryBoyMe(@Request() req: any) {
    this.requireDeliveryBoy(req);
    return this.storeService.getDeliveryBoyMe(req.user.sub);
  }

  /** On-duty / off-duty toggle. */
  @Patch('delivery-boys/me/online')
  @UseGuards(JwtAuthGuard)
  deliveryBoyOnline(@Request() req: any, @Body('isOnline') isOnline: boolean) {
    this.requireDeliveryBoy(req);
    return this.storeService.setDeliveryBoyOnline(req.user.sub, !!isOnline);
  }

  // ── Public (customer-facing) ─────────────────────────────────────────────

  /** List approved stores. Pass ?lat=&lng= to get nearby stores sorted by distance. */
  @Get()
  listAll(@Query('lat') lat?: string, @Query('lng') lng?: string) {
    const latNum = lat !== undefined ? Number(lat) : undefined;
    const lngNum = lng !== undefined ? Number(lng) : undefined;
    return this.storeService.listStores(latNum, lngNum);
  }

  /** Full-text search across store names, cities, and addresses. */
  @Get('search')
  search(@Query('q') q: string) {
    return this.storeService.searchStores(q || '');
  }

  /** Fetch a single store by ID — used by StoreDetail screen. */
  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.storeService.getStoreById(id);
  }

  // ── Owner-only mutating routes ───────────────────────────────────────────

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Request() req: any, @Body() dto: CreateStoreDto) {
    return this.storeService.create(req.user.sub, dto);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  update(@Request() req: any, @Body() dto: UpdateStoreDto) {
    return this.storeService.update(req.user.sub, dto);
  }

  @Patch('me/status')
  @UseGuards(JwtAuthGuard)
  toggleStatus(@Request() req: any, @Body('isOpen') isOpen: boolean) {
    return this.storeService.toggleStatus(req.user.sub, isOpen);
  }

  @Patch('me/hours')
  @UseGuards(JwtAuthGuard)
  updateHours(@Request() req: any, @Body() dto: UpdateStoreDto) {
    return this.storeService.update(req.user.sub, dto);
  }

  @Patch('me/bank')
  @UseGuards(JwtAuthGuard)
  updateBank(@Request() req: any, @Body() dto: UpdateStoreDto) {
    return this.storeService.update(req.user.sub, dto);
  }

  private requireDeliveryBoy(req: any) {
    if (req.user.role !== 'delivery_boy')
      throw new ForbiddenException('Delivery partner account required');
  }
}
