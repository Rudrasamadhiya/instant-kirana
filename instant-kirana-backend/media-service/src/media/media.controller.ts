import {
  Controller, Post, Delete, Param, Body, UploadedFile,
  UseInterceptors, UseGuards, Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { memoryStorage } from 'multer';

@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  upload(@UploadedFile() file: Express.Multer.File) {
    return this.mediaService.upload(file);
  }

  @Post('upload/product')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  uploadProduct(@UploadedFile() file: Express.Multer.File, @Request() req: any) {
    return this.mediaService.uploadProduct(req.user.storeId || req.user.sub, file);
  }

  @Post('upload/store')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  uploadStore(@UploadedFile() file: Express.Multer.File, @Request() req: any) {
    return this.mediaService.uploadStore(req.user.storeId || req.user.sub, file);
  }

  /**
   * Import a suggested image by URL: the server downloads it, converts to
   * webp, and stores it in OUR Firebase storage — so the app never hotlinks
   * third-party image URLs.  Body: { url: string }
   */
  @Post('import/product')
  importProduct(@Body('url') url: string, @Request() req: any) {
    return this.mediaService.importProductFromUrl(req.user.storeId || req.user.sub, url);
  }

  @Delete(':key')
  deleteImage(@Param('key') key: string) {
    return this.mediaService.deleteImage(decodeURIComponent(key));
  }
}
