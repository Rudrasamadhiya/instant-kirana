import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { StoreModule } from './store/store.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { OffersModule } from './offers/offers.module';
import { RemoteConfigModule } from './remote-config/remote-config.module';
import { Store } from './store/store.entity';
import { DeliveryBoy } from './store/delivery-boy.entity';
import { Campaign } from './campaigns/campaign.entity';
import { Offer } from './offers/offer.entity';
import { PosterTemplate } from './offers/poster-template.entity';
import { RemoteConfig } from './remote-config/remote-config.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      entities: [Store, DeliveryBoy, Campaign, Offer, PosterTemplate, RemoteConfig],
      synchronize: true,
    }),
    StoreModule,
    CampaignsModule,
    OffersModule,
    RemoteConfigModule,
  ],
})
export class AppModule {}
