import 'dotenv/config';
import 'reflect-metadata';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  if (!process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is required in .env');
  if (process.env.DATABASE_URL?.startsWith('file:./')) {
    process.env.DATABASE_URL = `file:${resolve(process.cwd(), 'prisma', process.env.DATABASE_URL.slice('file:./'.length))}`;
  }
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(Number(process.env.PORT || 3001));
}
bootstrap();