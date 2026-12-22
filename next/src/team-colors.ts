const TEAM_COLOR_COUNT = 10;   // --color-player-1 to --color-player-10

// Colors go out in ID order, not by rank, so a team keeps its color as the standings change
export function getTeamColors(teamIds: number[]): Record<number, string> {
  const teamColors: Record<number, string> = {};
  [...teamIds].sort((a, b) => a - b).forEach((id, index) => {
    teamColors[id] = `var(--color-player-${(index % TEAM_COLOR_COUNT) + 1})`;
  });
  return teamColors;
}
