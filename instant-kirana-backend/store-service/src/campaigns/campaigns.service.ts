import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campaign } from './campaign.entity';

@Injectable()
export class CampaignsService {
  constructor(
    @InjectRepository(Campaign) private repo: Repository<Campaign>,
  ) {}

  /** Live campaigns for an app (active + inside their show window). */
  async listActive(audience: string) {
    const now = new Date();
    const all = await this.repo.find({
      where: { audience, isActive: true },
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
    const campaigns = all.filter(c =>
      (!c.startsAt || c.startsAt <= now) && (!c.endsAt || c.endsAt >= now),
    );
    return { campaigns };
  }

  // ── Admin ──────────────────────────────────────────────────────────────

  async listAll() {
    const campaigns = await this.repo.find({ order: { sortOrder: 'ASC', createdAt: 'DESC' } });
    return { campaigns };
  }

  async create(dto: Partial<Campaign>) {
    if (!dto?.title?.trim()) throw new BadRequestException('Title is required');
    const campaign = this.repo.create({
      ...dto,
      title: dto.title.trim(),
      startsAt: dto.startsAt ? new Date(dto.startsAt as any) : null as any,
      endsAt: dto.endsAt ? new Date(dto.endsAt as any) : null as any,
    });
    return this.repo.save(campaign);
  }

  async update(id: string, dto: Partial<Campaign>) {
    const campaign = await this.repo.findOne({ where: { id } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (dto.startsAt) dto.startsAt = new Date(dto.startsAt as any) as any;
    if (dto.endsAt) dto.endsAt = new Date(dto.endsAt as any) as any;
    Object.assign(campaign, dto);
    return this.repo.save(campaign);
  }

  async remove(id: string) {
    const campaign = await this.repo.findOne({ where: { id } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    await this.repo.remove(campaign);
    return { message: 'Campaign deleted' };
  }
}
