export interface CastawayName {
  id: number;
  firstName: string;
  lastName: string;
  nickname: string | null;
}

/**
 * Short names by castaway ID: the nickname if they have one, else the first name.
 * Castaways whose short names clash get a last initial ("John S."), or their full name if that still clashes.
 * Pass the whole season's cast, because clashes are only found within `castaways`.
 */
export function getShortNames(castaways: CastawayName[]): Map<number, string> {
  const names = castaways.map(({ id, firstName, lastName, nickname }) => {
    // || because a nickname saved as an empty string also means there isn't one
    const short = nickname || firstName;
    return { id, short, initialed: `${short} ${lastName[0]}.`, full: `${firstName} ${lastName}` };
  });

  return new Map(names.map(({ id, short, initialed, full }) => {
    const others = names.filter(other => other.id !== id);
    if (!others.some(other => other.short === short)) return [id, short];
    if (!others.some(other => other.initialed === initialed)) return [id, initialed];
    return [id, full];
  }));
}
