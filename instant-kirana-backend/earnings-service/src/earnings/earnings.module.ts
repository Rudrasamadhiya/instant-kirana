import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { EarningsController } from './earnings.controller';
import { EarningsService } from './earnings.service';
import { Earning } from './earning.entity';
import { Payout } from './payout.entity';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Earning, Payout]),
    JwtModule.register({ secret: process.env.JWT_SECRET || 'secret' }),
  ],
  controllers: [EarningsController],
  providers: [EarningsService, JwtAuthGuard],
})
export class EarningsModule {}
