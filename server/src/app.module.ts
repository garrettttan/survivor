import { Module } from '@nestjs/common';
import { EpisodesController } from './episodes/episodes.controller.js';
import { HealthController } from './health/health.controller.js';
import { SeasonsController } from './seasons/seasons.controller.js';

@Module({
  controllers: [EpisodesController, HealthController, SeasonsController],
})
export class AppModule {}
