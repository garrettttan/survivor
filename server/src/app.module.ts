import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AdminEpisodesController } from './admin/admin-episodes.controller.js';
import { AdminSeasonsController } from './admin/admin-seasons.controller.js';
import { DbModule } from './db/db.module.js';
import { EpisodesController } from './episodes/episodes.controller.js';
import { HealthController } from './health/health.controller.js';
import { SeasonRepository } from './seasons/season.repository.js';
import { SeasonsController } from './seasons/seasons.controller.js';
import { CastawaysController } from './castaways/castaways.controller.js';
import { TeamsController } from './teams/teams.controller.js';

@Module({
  imports: [DbModule],
  controllers: [AdminEpisodesController, AdminSeasonsController, CastawaysController, EpisodesController, HealthController, SeasonsController, TeamsController],
  providers: [
    SeasonRepository,
    // Here instead of main.ts so that tests, which don't run main.ts, check schemas too
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
  ],
})
export class AppModule { }
