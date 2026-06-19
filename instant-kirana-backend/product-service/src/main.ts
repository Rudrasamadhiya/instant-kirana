import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { json } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Bulk catalog imports send large JSON bodies (default limit is only 100kb)
  app.use(json({ limit: '4mb' }));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({ origin: '*' });
  await app.listen(process.env.PORT || 3003);
  console.log(`Service running on port ${process.env.PORT || 3003}`);
}
bootstrap();
