// Playing cards forward, for a new episode or an edit, without the database: index.ts loads and saves, this decides.
//
// An edit to an episode changes the game for every episode after it (a corrected swap changes who wins Toka's
// immunity next episode), so editing replays each later episode from its own cards, stored or rebuilt, against
// the edited game, and reports what that changes in each.

import { EVENT_TYPE } from "../_shared/event-types.ts";
import type { EventRow } from "../_shared/replay.ts";
import { cardRows, isExtraVote, toEventRow, type Card, type CardRow, type SeasonData } from "./cards.ts";
import { gameState, type GameState } from "./game.ts";
import { rebuildEpisode, type Fallback } from "./rebuild.ts";

export interface PageError { card?: number; message: string }

/** Name → id lookups for gameState */
export interface Lookups {
  tribeIdByName: Map<string, number>;
  advantageIdByName: Map<string, number>;
}

/** An episode's cards played in order: the rows they make, errors by card, and the game before each card */
export interface Played {
  rows: (CardRow & { card: number; seq: number })[];
  errors: PageError[];
  states: GameState[];                           // one more than cards: the last is the game after every card
}

/** A row as the page shows it: event type by id and name, advantage as an id (or a new one's name), and its points */
export interface PageRow {
  castawayId: number;
  eventTypeId: number;
  eventType: string;                             // its name, to show
  otherCastawayId: number | null;
  advantage: number | string | null;
  tribeId: number | null;
  quantity: number;
  details: string | null;
  points: number;
}

/** What an episode's new rows change from its saved ones, compared as sets (seq aside) */
export interface Changes {
  added: PageRow[];
  removed: PageRow[];
}

/** An episode after the edited one, replayed from its own cards */
export interface LaterEpisode {
  episode: number;
  cards: Card[];
  played: Played;
  changes: Changes;
}

export interface EpisodeCards {
  cards: Card[];
  rebuilt: boolean;                              // no cards were stored, so they were rebuilt from the saved rows
  fallbacks: Fallback[];                         // rebuilt rows that became custom cards
}

const PLAYED = new Set<number>([EVENT_TYPE.playedAdvantageSuccessfully, EVENT_TYPE.wastedAdvantage, EVENT_TYPE.forcedAdvantage]);

/**
 * Plays the cards in order from the game `replayed` ends with, each against the game the cards before it make.
 * The rows they make are added to `replayed`, so a later episode can be played after them.
 */
export function playEpisode(cards: Card[], episode: number, data: SeasonData, lookups: Lookups, replayed: EventRow[]): Played {
  const played: Played = { rows: [], errors: [], states: [] };
  played.states.push(gameState(replayed, lookups.tribeIdByName, lookups.advantageIdByName));

  const cried = new Set<number>();               // crying counts once per castaway per episode
  const extraVotes = new Map<number, number>();  // castaway id → extra votes played this episode and not yet cast
  const nameOf = (id: number) => data.castawayById.get(id)?.name;
  cards.forEach((card, index) => {
    const { rows, errors } = cardRows(card, data, played.states[played.states.length - 1]);
    for (const row of rows.filter(r => r.eventType.id === EVENT_TYPE.criedOnCamera)) {
      if (cried.has(row.castawayId)) errors.push(`${nameOf(row.castawayId)} already cried this episode.`);
      cried.add(row.castawayId);
    }
    // An extra vote cast at a Tribal uses up one played on an earlier card this episode
    if (card?.type === "tribal" && card.outcome !== "rocks" && card.coinFlip?.won !== false) {
      for (const [key, target] of Object.entries(card.extraVotes ?? {})) {
        if (target === null || target === undefined) continue;
        const voter = Number(key), left = extraVotes.get(voter) ?? 0;
        if (left) extraVotes.set(voter, left - 1);
        else errors.push(`${nameOf(voter)} didn't play an extra vote before this Tribal.`);
      }
    }
    if (errors.length) rows.length = 0;
    // Counted only from a card that made its rows
    for (const row of rows.filter(r => PLAYED.has(r.eventType.id))) {
      const advantage = row.advantageId === null ? row.newAdvantage : data.advantageById.get(row.advantageId)?.name;
      if (isExtraVote(advantage)) extraVotes.set(row.castawayId, (extraVotes.get(row.castawayId) ?? 0) + 1);
    }
    for (const message of errors) played.errors.push({ card: index, message });
    for (const row of rows) {
      const seq = played.rows.length + 1;
      played.rows.push({ ...row, card: index, seq });
      replayed.push(toEventRow(row, data, episode, seq));
    }
    played.states.push(gameState(replayed, lookups.tribeIdByName, lookups.advantageIdByName));
  });
  return played;
}

/**
 * An entered episode's cards: the stored ones, or rebuilt from its saved rows. `events` are the season's saved
 * rows, sorted by episode then seq; `stored` maps episode → stored cards.
 */
export function episodeCards(
  episode: number, events: EventRow[], stored: Map<number, Card[]>, data: SeasonData, lookups: Lookups,
): EpisodeCards {
  const cards = stored.get(episode);
  if (cards) return { cards: withAdvantageIds(cards, data), rebuilt: false, fallbacks: [] };
  const rebuilt = rebuildEpisode(events.filter(e => e.episode === episode), events.filter(e => e.episode < episode),
    data, lookups.tribeIdByName, lookups.advantageIdByName);
  return { cards: rebuilt.cards, rebuilt: true, fallbacks: rebuilt.fallbacks };
}

/**
 * An edit to `episode`: its new cards played from the saved game before it, then every later episode's own cards
 * played after them in turn. Each episode's changes compare its new rows with its saved ones.
 */
export function playEdit(
  episode: number, cards: Card[], events: EventRow[], stored: Map<number, Card[]>, data: SeasonData, lookups: Lookups,
): { played: Played; changes: Changes; later: LaterEpisode[] } {
  const replayed = events.filter(e => e.episode < episode);
  const played = playEpisode(cards, episode, data, lookups, replayed);
  const savedRows = (ep: number) => events.filter(e => e.episode === ep);

  const later: LaterEpisode[] = [];
  for (const ep of [...new Set(events.map(e => e.episode))].filter(ep => ep > episode).sort((a, b) => a - b)) {
    // Rebuilt from the game as it was saved, then played against the edited one
    const { cards: laterCards } = episodeCards(ep, events, stored, data, lookups);
    const laterPlayed = playEpisode(laterCards, ep, data, lookups, replayed);
    later.push({ episode: ep, cards: laterCards, played: laterPlayed, changes: rowChanges(laterPlayed.rows, savedRows(ep)) });
  }
  return { played, changes: rowChanges(played.rows, savedRows(episode)), later };
}

export function pageRow(r: CardRow): PageRow {
  return {
    castawayId: r.castawayId, eventTypeId: r.eventType.id, eventType: r.eventType.name, otherCastawayId: r.otherCastawayId,
    advantage: r.advantageId ?? r.newAdvantage, tribeId: r.tribeId, quantity: r.quantity, details: r.details,
    points: r.eventType.points * r.quantity,
  };
}

function savedPageRow(e: EventRow): PageRow {
  return {
    castawayId: e.castaway_id, eventTypeId: e.event_type_id, eventType: e.event, otherCastawayId: e.other_castaway_id, advantage: e.advantage_id,
    tribeId: e.tribe_id, quantity: Number(e.quantity ?? 1), details: e.details, points: Number(e.points),
  };
}

// Points aside, what makes a row the same row
const rowKey = (r: PageRow) =>
  JSON.stringify([r.castawayId, r.eventTypeId, r.otherCastawayId, r.advantage, r.tribeId, r.quantity, r.details ?? null]);

/** The new rows not saved, and the saved rows not made again (a row made twice and saved once is added once) */
export function rowChanges(rows: CardRow[], saved: EventRow[]): Changes {
  const left = new Map<string, PageRow[]>();
  for (const s of saved.map(savedPageRow)) left.set(rowKey(s), [...(left.get(rowKey(s)) ?? []), s]);
  const added: PageRow[] = [];
  for (const r of rows.map(pageRow)) {
    const match = left.get(rowKey(r));
    if (match?.length) match.pop();
    else added.push(r);
  }
  return { added, removed: [...left.values()].flat() };
}

/**
 * Stored cards with each advantage named by id. A card that found a new advantage was stored with its name, and the
 * save created it; names are unique within a season, so the name now points at that advantage.
 */
function withAdvantageIds(cards: Card[], data: SeasonData): Card[] {
  const idByName = new Map([...data.advantageById.values()].map(a => [a.name, a.id]));
  const idOf = (value: unknown) => typeof value === "string" && idByName.has(value.trim()) ? idByName.get(value.trim()) : value;
  return cards.map(card => {
    // A won coin flip's idol, like a found advantage, was named; the save created it
    if (card.coinFlip && typeof card.coinFlip === "object") card = { ...card, coinFlip: { ...card.coinFlip, advantage: idOf(card.coinFlip.advantage) } };
    return typeof card.advantage === "string" && idByName.has(card.advantage.trim()) ? { ...card, advantage: idOf(card.advantage) } : card;
  });
}
