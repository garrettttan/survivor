import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller.js';
import { SeasonsController } from './seasons/seasons.controller.js';
import { CastawaysController } from './castaways/castaways.controller.js';

@Module({
  controllers: [CastawaysController, HealthController, SeasonsController],
})
export class AppModule { }
