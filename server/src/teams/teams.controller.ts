import { Controller, Get, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import type { Castaway } from 'shared/home';
import type { TeamCastaway, TeamResponse } from 'shared/team';
import { MOCK_CASTAWAYS, MOCK_CHART_DATA, MOCK_TEAM_STANDINGS } from '../seasons/seasons.controller.js';

@Controller('teams')
export class TeamsController {
  @Get(':id')
  getTeam(@Param('id', ParseIntPipe) id: number): TeamResponse {
    const team = getMockTeam(id);
    if (!team) throw new NotFoundException();
    return team;
  }
}

// Mocked until there's a database to read from. Built on the home page's data so the two agree.
function getMockTeam(id: number): TeamResponse | undefined {
  const standing = MOCK_TEAM_STANDINGS.find(team => team.id === id);
  if (!standing) return undefined;

  const { name, rank, points, winnerPickId } = standing;
  const winnerPick = MOCK_CASTAWAYS.find(castaway => castaway.id === winnerPickId);
  return {
    id,
    name,
    allTeamIds: MOCK_TEAM_STANDINGS.map(team => team.id),
    rank,
    points,
    roster: MOCK_CASTAWAYS.filter(({ teamId }) => teamId === id).map(toTeamCastaway),
    winnerPick: winnerPick && toTeamCastaway(winnerPick),
    episodePoints: MOCK_CHART_DATA.find(({ teamId }) => teamId === id)?.episodePoints ?? [],
  };
}

// Leaves out the tribe and team, which the team sheet doesn't show
function toTeamCastaway({ id, name, note, eliminated, points }: Castaway): TeamCastaway {
  return { id, name, note, eliminated, points };
}
