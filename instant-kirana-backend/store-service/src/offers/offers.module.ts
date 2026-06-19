import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { OffersController } from './offers.controller';
import { PostersController } from './posters.controller';
import { OffersService } from './offers.service';
import { Offer } from './offer.entity';
import { PosterTemplate } from './poster-template.entity';
import { Store } from '../store/store.entity';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { AdminGuard } from '../common/admin.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Offer, PosterTemplate, Store]),
    JwtModule.register({ secret: process.env.JWT_SECRET || 'secret' }),
  ],
  controllers: [OffersController, PostersController],
  providers: [OffersService, JwtAuthGuard, AdminGuard],
})
export class OffersModule {}
