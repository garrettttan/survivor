import type { CastawayStanding } from 'shared/home';

export type CastawaySortField = 'points' | 'castaway' | 'tribe' | 'team';
export type SortOrder = 'asc' | 'desc';

export interface CastawaySort {
  field: CastawaySortField;
  order: SortOrder;
}

const compareBy: Record<CastawaySortField, (a: CastawayStanding, b: CastawayStanding) => number> = {
  points: (a, b) => a.points - b.points,
  castaway: (a, b) => a.name.localeCompare(b.name),
  tribe: (a, b) => a.tribe.name.localeCompare(b.tribe.name),
  team: (a, b) => a.teamName.localeCompare(b.teamName),
};

// The order a field starts in when it's picked: best score first, names A to Z
export function getDefaultSort(field: CastawaySortField): CastawaySort {
  return { field, order: field === 'points' ? 'desc' : 'asc' };
}

export function sortCastaways(castaways: CastawayStanding[], { field, order }: CastawaySort): CastawayStanding[] {
  const direction = order === 'asc' ? 1 : -1;
  // Ties ignore `order`, so a tribe or team always lists its highest scorer first
  return [...castaways].sort((a, b) =>
    direction * compareBy[field](a, b) || compareBy.points(b, a) || compareBy.castaway(a, b));
}
