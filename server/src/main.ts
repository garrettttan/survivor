import { StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Vercel will forward /api requests with the prefix still on the path
  app.setGlobalPrefix('api');
  // Checks parameters that are given a schema, such as @Body({ schema })
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  await app.listen(process.env.PORT ?? 3000);
}

// Not awaited: Vercel waits for this file to finish loading before it lets listen() complete, so awaiting would hang
void bootstrap();
