import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';
import { Store } from './store.entity';
import { DeliveryBoy } from './delivery-boy.entity';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { AdminGuard } from '../common/admin.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Store, DeliveryBoy]),
    JwtModule.register({ secret: process.env.JWT_SECRET || 'secret' }),
  ],
  controllers: [StoreController],
  providers: [StoreService, JwtAuthGuard, AdminGuard],
})
export class StoreModule {}
