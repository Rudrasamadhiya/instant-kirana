import {
  Controller, Get, Post, Patch, Delete, Body, Param, UseGuards,
  OnModuleInit, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PosterTemplate } from './poster-template.entity';
import { AdminGuard } from '../common/admin.guard';

const SEED: Partial<PosterTemplate>[] = [
  { name: 'Fresh Green', colors: ['#16a34a', '#15803d'], emoji: '🛒', textTone: 'light',
    headline: '{shop} is now ONLINE!', subline: 'Order from home · delivered in minutes', sortOrder: 1 },
  { name: 'Festive Orange', colors: ['#f97316', '#dc2626'], emoji: '🎉', textTone: 'light',
    headline: 'Festive offers at {shop}!', subline: 'Fresh stock · best prices · home delivery', sortOrder: 2 },
  { name: 'Royal Purple', colors: ['#7c3aed', '#4f46e5'], emoji: '✨', textTone: 'light',
    headline: 'Why step out? {shop} delivers!', subline: 'Groceries at your door — order now', sortOrder: 3 },
  { name: 'Morning Fresh', colors: ['#fef9c3', '#fde68a'], emoji: '🌅', textTone: 'dark',
    headline: 'Good morning! {shop} is open', subline: 'Milk, bread & daily needs — delivered', sortOrder: 4 },
];

@Controller('poster-templates')
export class PostersController implements OnModuleInit {
  constructor(
    @InjectRepository(PosterTemplate) private repo: Repository<PosterTemplate>,
  ) {}

  /** Seed the starter templates once. */
  async onModuleInit() {
    try {
      const count = await this.repo.count();
      if (count === 0) await this.repo.save(SEED.map(s => this.repo.create(s)));
    } catch { /* best-effort */ }
  }

  /** Kirana app fetches active templates (public). */
  @Get()
  async list() {
    const templates = await this.repo.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
    return { templates };
  }

  // ── Admin: add/edit templates without an app update ────────────────────

  @Get('admin/all')
  @UseGuards(AdminGuard)
  async listAll() {
    const templates = await this.repo.find({ order: { sortOrder: 'ASC' } });
    return { templates };
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  create(@Body() dto: Partial<PosterTemplate>) {
    if (!dto?.name || !dto?.headline) throw new BadRequestException('name and headline are required');
    if (!dto.colors || dto.colors.length !== 2) throw new BadRequestException('colors must be two hex values');
    return this.repo.save(this.repo.create(dto));
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  async update(@Param('id') id: string, @Body() dto: Partial<PosterTemplate>) {
    const t = await this.repo.findOne({ where: { id } });
    if (!t) throw new NotFoundException('Template not found');
    Object.assign(t, dto);
    return this.repo.save(t);
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  async remove(@Param('id') id: string) {
    const t = await this.repo.findOne({ where: { id } });
    if (!t) throw new NotFoundException('Template not found');
    await this.repo.remove(t);
    return { message: 'Template deleted' };
  }
}
