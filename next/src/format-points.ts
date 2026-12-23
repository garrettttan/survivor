// 4 to "+4", -1 to "-1"
export function formatPoints(points: number): string {
  return points > 0 ? `+${points}` : `${points}`;
}
