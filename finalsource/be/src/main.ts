import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useBodyParser('json', { strict: false });
  const allowedOrigins = process.env.CORS_ORIGINS?.split(',') ?? [
    'http://localhost:8080',
    'http://localhost:5173',
  ];

  app.enableCors({ origin: allowedOrigins, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true }),
  );

  await app.listen(Number(process.env.PORT ?? 3000));
}

void bootstrap();
