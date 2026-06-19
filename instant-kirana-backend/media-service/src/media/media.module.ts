import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { FirebaseStorageService } from './firebase-storage.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@Module({
  imports: [JwtModule.register({ secret: process.env.JWT_SECRET || 'secret' })],
  controllers: [MediaController],
  providers: [MediaService, FirebaseStorageService, JwtAuthGuard],
})
export class MediaModule {}
