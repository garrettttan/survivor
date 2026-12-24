import type { HomeResponse } from 'shared/home';
import { getTeamColors } from '../../team-colors';
import { TeamSheet } from './TeamSheet';

export interface HomeDataTeamSheetProps {
  homeData: HomeResponse;
  teamId: number;
  onClose: () => void;
}

// A TeamSheet filled in from the home page's data. Renders nothing if the team isn't in it.
export function HomeDataTeamSheet({ homeData, teamId, onClose }: HomeDataTeamSheetProps) {
  const { standings, castaways, chart } = homeData;
  const team = standings.find(({ id }) => id === teamId);
  if (!team) return null;

  return (
    <TeamSheet
      key={team.id}
      teamName={{ name: team.name, color: getTeamColors(standings.map(({ id }) => id))[team.id] }}
      rank={team.rank}
      points={team.points}
      roster={castaways.filter(castaway => castaway.teamId === team.id)}
      winnerPick={castaways.find(({ id }) => id === team.winnerPickId)}
      episodePoints={chart.find(series => series.teamId === team.id)?.episodePoints ?? []}
      onClose={onClose}
    />
  );
}
