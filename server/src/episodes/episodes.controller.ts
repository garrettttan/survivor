import { Controller, Get, Inject, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import type { EpisodeResponse } from 'shared/episode';
import { ScoringRules } from '../domain/scoring-rules.js';
import { Season } from '../domain/season.js';
import { SeasonRepository } from '../seasons/season.repository.js';
import { PresenterContext, toEventLabel, toOutcomeDisplays } from './game-event.presenter.js';

@Controller('episodes')
export class EpisodesController {
  // Named explicitly because `vercel dev` compiles without the type information Nest would use to find it
  constructor(@Inject(SeasonRepository) private readonly seasonRepository: SeasonRepository) { }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number): Promise<EpisodeResponse> {
    const episode = await this.seasonRepository.findEpisode(id);
    if (!episode) throw new NotFoundException();

    const { seasonNumber, number, title, airDate } = episode;
    const [seasonEpisodes, castaways, tribes, teams, rules, gameEvents] = await Promise.all([
      this.seasonRepository.findEpisodes(seasonNumber),
      this.seasonRepository.findCastaways(seasonNumber),
      this.seasonRepository.findTribes(seasonNumber),
      this.seasonRepository.findTeams(seasonNumber),
      this.seasonRepository.findScoringRules(seasonNumber),
      this.seasonRepository.findGameEvents(seasonNumber),
    ]);

    // The whole season is replayed because an event's outcomes can depend on earlier episodes
    const season = new Season(castaways.map(c => c.id), tribes.map(t => t.id));
    const eventResults = season.replay(gameEvents).eventResults.filter(({ episodeNumber }) => episodeNumber === number);
    const episodeOutcomes = eventResults.flatMap(result => result.outcomes);
    const scoringRules = new ScoringRules(rules);
    const presenterContext = new PresenterContext(castaways, tribes);

    return {
      id,
      number,
      title,
      airDate,
      // Empty until there are events for winning immunity and going out, which is what the headlines are about
      headlines: [],
      teams: teams
        .map(team => ({
          id: team.id,
          name: team.name,
          points: scoringRules.totalPoints(episodeOutcomes, team.castawayIds),
        }))
        .sort((a, b) => b.points - a.points),
      events: eventResults.map(({ payload, outcomes }) => ({
        label: toEventLabel(payload),
        outcomes: toOutcomeDisplays(presenterContext, outcomes, scoringRules),
      })),
      previousEpisodeId: seasonEpisodes.find(e => e.number === number - 1)?.id,
      nextEpisodeId: seasonEpisodes.find(e => e.number === number + 1)?.id,
    };
  }
}
