import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import express from 'express';

const server = express();
let bootstrapped = false;

export default async function handler(req: any, res: any) {
  if (!bootstrapped) {
    const app = await NestFactory.create(
      AppModule,
      new ExpressAdapter(server),
      { logger: ['error', 'warn'] },
    );
    // Bulk catalog imports send large JSON bodies (default limit is only 100kb)
    app.use(express.json({ limit: '4mb' }));
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.enableCors({ origin: '*' });
    await app.init();
    bootstrapped = true;
  }
  server(req, res);
}
