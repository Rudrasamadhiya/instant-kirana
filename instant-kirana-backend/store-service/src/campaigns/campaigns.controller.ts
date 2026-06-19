import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { AdminGuard } from '../common/admin.guard';
import { Campaign } from './campaign.entity';

@Controller('campaigns')
export class CampaignsController {
  constructor(private campaigns: CampaignsService) {}

  /** Apps fetch their live cards: GET /campaigns?audience=customer|store */
  @Get()
  listActive(@Query('audience') audience: string) {
    return this.campaigns.listActive(audience === 'store' ? 'store' : 'customer');
  }

  // ── Admin (x-admin-key) — manage everything from the admin app ─────────

  @Get('admin/all')
  @UseGuards(AdminGuard)
  listAll() {
    return this.campaigns.listAll();
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  create(@Body() dto: Partial<Campaign>) {
    return this.campaigns.create(dto);
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  update(@Param('id') id: string, @Body() dto: Partial<Campaign>) {
    return this.campaigns.update(id, dto);
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  remove(@Param('id') id: string) {
    return this.campaigns.remove(id);
  }
}
