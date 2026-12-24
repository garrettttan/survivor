import { Module } from '@nestjs/common';
import { EpisodesController } from './episodes/episodes.controller.js';
import { HealthController } from './health/health.controller.js';
import { SeasonsController } from './seasons/seasons.controller.js';
import { CastawaysController } from './castaways/castaways.controller.js';

@Module({
  controllers: [CastawaysController, EpisodesController, HealthController, SeasonsController],
})
export class AppModule { }
