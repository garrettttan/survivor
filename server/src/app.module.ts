import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller.js';
import { SeasonsController } from './seasons/seasons.controller.js';

@Module({
  controllers: [HealthController, SeasonsController],
})
export class AppModule {}
