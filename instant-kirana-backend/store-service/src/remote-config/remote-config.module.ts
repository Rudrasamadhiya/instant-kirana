import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RemoteConfig } from './remote-config.entity';
import { RemoteConfigService } from './remote-config.service';
import { RemoteConfigController } from './remote-config.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RemoteConfig])],
  providers: [RemoteConfigService],
  controllers: [RemoteConfigController],
})
export class RemoteConfigModule {}
