import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule);
// Vercel will forward /api requests with the prefix still on the path
app.setGlobalPrefix('api');
await app.listen(process.env.PORT ?? 3000);
