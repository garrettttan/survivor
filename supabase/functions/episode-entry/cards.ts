// Cards → events rows, and the checks on them. A card is what the admin page sends for one thing that happened
// (its shapes are listed in js/admin/admin-cards.js); a card can make several rows.
//
// Rows follow how past seasons were recorded: team wins and sit-outs in a tribe challenge carry the tribe, votes
// point at who they voted for, the Voted out row follows the votes, and a swap gives a row to everyone placed (even
// someone who stays).

import { EVENT_TYPE, WIN_TYPES } from "../_shared/event-types.ts";
import type { EventRow } from "../_shared/replay.ts";
import { shortNames } from "../_shared/short-names.ts";
import type { GameState } from "./game.ts";

export interface Castaway { id: number; firstName: string; lastName: string; name: string; nickname: string | null }
export interface Tribe { id: number; name: string; color: string }
export interface EventType {
  id: number;
  category: string;
  name: string;
  changesTribe: boolean;
  endsGame: boolean;
  advantageEffect: "gain" | "lose" | null;
  points: number;                                // the season's default points; 0 when it has no scoring row
}
export interface Advantage { id: number; name: string }

/** What the card rules look things up in */
export interface SeasonData {
  season: number;
  castawayById: Map<number, Castaway>;
  tribeById: Map<number, Tribe>;
  eventTypeById: Map<number, EventType>;
  advantageById: Map<number, Advantage>;
}

/** One events row a card makes, before it's numbered */
export interface CardRow {
  castawayId: number;
  eventType: EventType;
  otherCastawayId: number | null;
  advantageId: number | null;
  newAdvantage: string | null;                   // the name of an advantage first found this episode (not saved yet)
  tribeId: number | null;
  quantity: number;
  details: string | null;
}

/** A card as the admin page sends it (shapes in js/admin/admin-cards.js) */
// deno-lint-ignore no-explicit-any
export type Card = Record<string, any>;

type Result = { rows: CardRow[]; errors: string[] };

/** The rows a card makes, or why it can't make them. `game` is the game just before the card. */
export function cardRows(card: Card, data: SeasonData, game: GameState): Result {
  switch (card?.type) {
    case "tribeChange": return tribeChangeRows(card, data, game);
    case "challenge": return challengeRows(card, data, game);
    case "tribal": return tribalRows(card, data, game);
    case "advantage": return advantageRows(card, data, game);
    case "exit": return exitRows(card, data, game);
    case "moment": return momentRows(card, data, game);
    case "ftc": return ftcRows(card, data, game);
    case "custom": return customRows(card, data);
    default: return { rows: [], errors: [`Unknown card type "${card?.type}".`] };
  }
}

// ── Who's where ──────────────────────────────────────────────────────────────

// Castaways still in the game, in id order
function activeIds(data: SeasonData, game: GameState): number[] {
  return [...data.castawayById.keys()].filter(id => !game.out.includes(id));
}

function membersOf(tribeId: number, data: SeasonData, game: GameState): number[] {
  return activeIds(data, game).filter(id => game.tribeOf[id] === tribeId);
}

function tribeName(data: SeasonData, id: number): string {
  return data.tribeById.get(id)?.name ?? `tribe ${id}`;
}

// A tribe with someone still in the game on it, or an error saying why not
function tribeInPlay(value: unknown, label: string, data: SeasonData, game: GameState, errors: string[]): number | null {
  const id = idOrNull(value);
  if (id === null) errors.push(`Pick ${label}.`);
  else if (!data.tribeById.has(id)) errors.push("That tribe isn't in this season.");
  else if (!membersOf(id, data, game).length) errors.push(`No one still in the game is on ${tribeName(data, id)}.`);
  else return id;
  return null;
}

// A card's map of castaway id → value (JSON object keys are strings)
function entries(map: unknown): [number, unknown][] {
  if (!map || typeof map !== "object") return [];
  return Object.entries(map).map(([k, v]) => [Number(k), v]);
}

// ── Tribe change ─────────────────────────────────────────────────────────────
// Swap: everyone still in the game is placed on a tribe and gets a Swapped tribes row. Switched
// Tribes: one castaway's Switched tribes row. Merge: a Merged row for everyone still in the game.
// Start: a Starting tribe row for each castaway placed, none of whom is on a tribe yet. Starting tribes are loaded
// from a CSV before the season; this kind lets an episode with them be edited as cards. A null tribe means they
// started the game without one (someone who arrives later).
function tribeChangeRows(card: Card, data: SeasonData, game: GameState): Result {
  const errors: string[] = [];
  if (card.kind === "start") return startRows(card, data, game);
  if (card.kind === "move") {
    const id = activeCastaway(card.castawayId, "who switched", data, game, errors);
    const tribeId = idOrNull(card.tribeId);
    if (tribeId === null) errors.push("Pick their new tribe.");
    else if (!data.tribeById.has(tribeId)) errors.push("That tribe isn't in this season.");
    else if (id !== null && game.tribeOf[id] === tribeId) errors.push(`${name(data, id)} is already on ${tribeName(data, tribeId)}.`);
    const switched = eventType(data, EVENT_TYPE.switchedTribes, errors);
    if (errors.length) return { rows: [], errors };
    return { rows: [row(id!, switched, { tribeId })], errors };
  }

  if (card.kind === "merge") {
    const tribeId = idOrNull(card.tribeId);
    if (tribeId === null) errors.push("Pick the merged tribe.");
    else if (!data.tribeById.has(tribeId)) errors.push("That tribe isn't in this season.");
    const merged = eventType(data, EVENT_TYPE.merged, errors);
    if (errors.length) return { rows: [], errors };
    return { rows: activeIds(data, game).map(id => row(id, merged, { tribeId })), errors };
  }

  if (card.kind !== "swap") return { rows: [], errors: ["Pick the kind of tribe change."] };
  const moves = entries(card.moves);
  const unplaced = activeIds(data, game).filter(id => !moves.some(([placed]) => placed === id));
  if (unplaced.length) {
    errors.push(`Everyone has to be on a tribe after a swap. Still to place: ${unplaced.map(id => name(data, id)).join(", ")}.`);
  }
  for (const [id, tribeId] of moves) {
    activeCastaway(id, "a castaway", data, game, errors);
    if (typeof tribeId !== "number" || !data.tribeById.has(tribeId)) errors.push(`Pick a tribe in this season for ${name(data, id)}.`);
  }
  const swapped = eventType(data, EVENT_TYPE.swappedTribes, errors);
  if (errors.length) return { rows: [], errors };
  // Tribe by tribe, as entered
  const tribeOrder = [...data.tribeById.keys()];
  moves.sort(([a, ta], [b, tb]) => tribeOrder.indexOf(ta as number) - tribeOrder.indexOf(tb as number) || a - b);
  return { rows: moves.map(([id, tribeId]) => row(id, swapped, { tribeId: tribeId as number })), errors };
}

function startRows(card: Card, data: SeasonData, game: GameState): Result {
  const errors: string[] = [];
  const moves = entries(card.moves);
  if (!moves.length) errors.push("Place at least one castaway.");
  for (const [id, tribeId] of moves) {
    const active = activeCastaway(id, "a castaway", data, game, errors);
    if (active !== null && game.tribeOf[active] !== undefined) {
      errors.push(`${name(data, active)} is already on ${tribeName(data, game.tribeOf[active])}.`);
    }
    if (tribeId !== null && (typeof tribeId !== "number" || !data.tribeById.has(tribeId))) {
      errors.push(`Pick a tribe in this season for ${name(data, id)}, or no tribe.`);
    }
  }
  const starting = eventType(data, EVENT_TYPE.startingTribe, errors);
  if (errors.length) return { rows: [], errors };
  // Tribe by tribe, then anyone without one
  const tribeOrder = [...data.tribeById.keys()];
  const place = (t: unknown) => t === null ? tribeOrder.length : tribeOrder.indexOf(t as number);
  moves.sort(([a, ta], [b, tb]) => place(ta) - place(tb) || a - b);
  return { rows: moves.map(([id, tribeId]) => row(id, starting, { tribeId: tribeId as number | null })), errors };
}

// ── Challenge ────────────────────────────────────────────────────────────────
// Won immunity or reward for everyone on the winning tribe or team (or the individual winner), the 2nd place
// rows when three or more competed, Sat out rows (with the castaway's tribe only in a tribe challenge, since
// individual and team challenges aren't competed by tribe), and Brought on reward rows for anyone the winners took
// along on a reward (any format; anyone still in who didn't win it, e.g. from a losing tribe). A challenge for
// immunity and reward makes immunity rows only, plus anyone brought on the reward.
function challengeRows(card: Card, data: SeasonData, game: GameState): Result {
  const errors: string[] = [];
  if (!["immunity", "reward", "both"].includes(card.prize)) errors.push("Pick the prize.");
  if (!["tribe", "individual", "teams"].includes(card.format)) errors.push("Pick the format.");
  if (errors.length) return { rows: [], errors };
  const prize = card.prize === "reward" ? "reward" : "immunity";
  const rows: CardRow[] = [];

  const satOut: number[] = [];
  for (const id of Array.isArray(card.satOut) ? card.satOut : []) {
    const active = activeCastaway(id, "who sat out", data, game, errors);
    if (active !== null) satOut.push(active);
  }
  // Who won 1st place (they can't also be brought on the reward)
  const winners: number[] = [];
  const won = (ids: number[], second: boolean, tribeId: number | null) => {
    const type = eventType(data, WIN_TYPES[card.format === "individual" ? "individual" : "team"][prize][second ? 1 : 0]!, errors);
    for (const id of ids) {
      if (satOut.includes(id)) continue;
      rows.push(row(id, type, { tribeId }));
      if (!second) winners.push(id);
    }
  };

  if (card.format === "individual") {
    const winner = activeCastaway(card.first, "the winner", data, game, errors);
    if (winner !== null && satOut.includes(winner)) errors.push(`${name(data, winner)} can't win and sit out.`);
    if (winner !== null) won([winner], false, null);
  } else if (card.format === "tribe") {
    const tribesInPlay = new Set(activeIds(data, game).map(id => game.tribeOf[id]));
    const first = tribeInPlay(card.first, "the winning tribe", data, game, errors);
    if (first !== null) won(membersOf(first, data, game), false, first);
    if (card.second != null) {
      const second = tribeInPlay(card.second, "the 2nd place tribe", data, game, errors);
      if (tribesInPlay.size < 3) errors.push("2nd place only counts with three or more tribes.");
      else if (second !== null && second === first) errors.push("1st and 2nd place can't be the same tribe.");
      else if (second !== null) won(membersOf(second, data, game), true, second);
    }
  } else {
    const teamCount = card.teamCount;
    if (!Number.isInteger(teamCount) || teamCount < 2) errors.push("Pick how many teams there were.");
    const teams = entries(card.teams);
    for (const [id] of teams) activeCastaway(id, "a castaway", data, game, errors);
    // Everyone still in the game is on a team or sat out: anyone not put on a team sat out
    for (const id of activeIds(data, game)) {
      if (!satOut.includes(id) && !teams.some(([placed]) => placed === id)) satOut.push(id);
    }
    const team = (n: number) => teams.filter(([, t]) => t === n).map(([id]) => id);
    const first = idOrNull(card.first);
    if (first === null || first < 1 || first > teamCount) errors.push("Pick the winning team.");
    else if (!team(first).length) errors.push(`No one is on Team ${first}.`);
    else won(team(first), false, null);
    const second = idOrNull(card.second);
    if (second !== null) {
      if (teamCount < 3) errors.push("2nd place only counts with three or more teams.");
      else if (second === first) errors.push("1st and 2nd place can't be the same team.");
      else if (!team(second).length) errors.push(`No one is on Team ${second}.`);
      else won(team(second), true, null);
    }
  }

  if (card.prize !== "immunity") {
    const brought = eventType(data, EVENT_TYPE.broughtOnReward, errors);
    for (const id of Array.isArray(card.broughtOnReward) ? card.broughtOnReward : []) {
      const guest = activeCastaway(id, "who they brought", data, game, errors);
      if (guest === null) continue;
      if (winners.includes(guest)) {
        errors.push(card.format === "individual" ? "The winner can't bring themselves."
          : `${name(data, guest)} won the reward, so wasn't brought on it.`);
      } else {
        rows.push(row(guest, brought));
      }
    }
  }

  const sat = eventType(data, EVENT_TYPE.satOutOfChallenge, errors);
  for (const id of satOut) {
    rows.push(row(id, sat, { tribeId: card.format === "tribe" ? game.tribeOf[id] ?? null : null }));
  }
  if (errors.length) return { rows: [], errors };
  return { rows, errors };
}

// ── Tribal Council ───────────────────────────────────────────────────────────
// A Voted correctly or incorrectly row per final-round vote (pointing at who they voted for; none for No vote).
// After all of them, a row for whoever each vote was for, pointing back at the voter, in order of the voter's name:
// Received a vote, or Received a nullified vote when they were safe (an idol, Shot in the Dark or immunity), so the
// season's scoring can treat the two differently. Then Voted out for whoever went home. Rocks: just Went home on rocks, no vote rows. A deadlock consensus is
// recorded like a vote. Shot in the Dark (a vote of "shot") gives up the vote for one row: shotSafe if it saved them,
// else shotNotSafe.
//
// `safe` says who was safe at this Tribal and why: individual immunity, an idol, or Shot in the Dark. A safe castaway
// can't be the one who went home; votes for them still count, as incorrect. Immunity and idols are saved by their
// own cards (the challenge, the advantage played), so here they're only checked; Shot in the Dark makes its row.
//
// `pairs` is set when the castaways were paired up: each still votes on their own, but for a pair, and a pair goes home.
// It maps each castaway at Tribal to a pair number. A vote names any member of the pair it's for; its row carries the
// pair's short names in details, as the site shows them ("Kilby & Kristin"; no other castaway, since it's for both). bootId is any member of the pair that went home:
// each of them gets an exit row, and a vote for that pair is correct. Safety covers the whole pair: when one partner is
// safe (their idol, their Shot in the Dark, immunity), neither can go home, and votes for the pair are nullified for
// both. `safe` still lists only who was safe themselves (who played the idol or rolled).
//
// `extraVotes` (voter → target) is a second vote cast with an extra vote advantage. It's a vote like any other (a
// Voted correctly or incorrectly row right after the voter's own, and its received rows), so it scores like one. That
// they played an extra vote earlier in the episode is checked across cards (edit.ts playEpisode).
//
// `coinFlip` is set when someone at Tribal flipped a coin and called it: { castawayId, won, advantage } (advantage:
// the new idol's name, or its id once the episode is saved). Lost: a Lost
// the coin flip row is the whole Tribal (they go home, no one votes). Won: they're safe (`safe` marks them 'coin'),
// and a Won the coin flip row carrying the new idol they won (`advantage`, its name) comes first; then the Tribal
// goes on as usual.
const SAFE_REASONS: Record<string, string> = { immunity: "immunity", idol: "an idol", shot: "Shot in the Dark", coin: "the coin flip" };

/** Whether an advantage is an extra vote. Advantages have only a name, and every season names these "Extra vote …". */
export function isExtraVote(advantageName: string | null | undefined): boolean {
  return /^extra vote\b/i.test(advantageName?.trim() ?? "");
}

function tribalRows(card: Card, data: SeasonData, game: GameState): Result {
  const errors: string[] = [];
  const tribeId = tribeInPlay(card.tribeId, "the tribe at Tribal", data, game, errors);
  const flip = card.coinFlip ?? null;
  // A lost coin flip has no outcome: no one votes
  const outcomeOk = flip?.won === false || ["voted", "rocks", "consensus"].includes(card.outcome);
  if (tribeId === null) {
    if (!outcomeOk) errors.push("Pick how it ended.");
    return { rows: [], errors };
  }
  const attendees = membersOf(tribeId, data, game);
  const flipRows: CardRow[] = [];
  if (flip !== null) {
    const flipper = idOrNull(flip.castawayId);
    if (flipper === null) errors.push("Pick who flipped the coin.");
    else if (!attendees.includes(flipper)) errors.push(`${name(data, flipper)} wasn't at this Tribal, so can't have flipped the coin.`);
    if (typeof flip.won !== "boolean") errors.push("Pick whether they called the coin flip right.");
    if (errors.length) return { rows: [], errors };
    if (!flip.won) return lostCoinFlipRows(card, flipper!, data, errors);
    flipRows.push(...wonCoinFlipRows(card, flipper!, data, game, errors));
  }
  if (!outcomeOk) errors.push("Pick how it ended.");
  if (errors.length) return { rows: [], errors };
  const bootId = idOrNull(card.bootId);
  if (bootId === null) errors.push("Pick who went home.");
  else if (!attendees.includes(bootId)) errors.push(`${name(data, bootId)} wasn't at this Tribal.`);

  // Each castaway's pair (themselves alone when there are no pairs)
  const pairs = new Map(entries(card.pairs));
  const paired = pairs.size > 0;
  for (const [id, pair] of pairs) {
    if (!attendees.includes(id)) errors.push(`${name(data, id)} wasn't at this Tribal, so can't be in a pair.`);
    else if (!Number.isInteger(pair) || (pair as number) < 1) errors.push(`Pick ${name(data, id)}'s pair.`);
  }
  if (paired) for (const id of attendees) if (!pairs.has(id)) errors.push(`Put ${name(data, id)} in a pair.`);
  const pairOf = (id: number) => paired && pairs.has(id) ? attendees.filter(a => pairs.get(a) === pairs.get(id)) : [id];
  const pairName = (id: number) => pairOf(id).map(member => shortName(data, member)).join(" & ");
  const wentHome = bootId === null ? [] : pairOf(bootId);

  const safe = new Map(entries(card.safe));
  const flipper = flip === null ? null : idOrNull(flip.castawayId);
  if (flipper !== null && safe.get(flipper) !== "coin") errors.push(`${name(data, flipper)} won the coin flip, so was safe with it.`);
  for (const [id, reason] of safe) {
    if (!attendees.includes(id)) errors.push(`${name(data, id)} wasn't at this Tribal, so can't be safe at it.`);
    else if (typeof reason !== "string" || !SAFE_REASONS[reason]) errors.push(`Pick why ${name(data, id)} was safe.`);
    else if (reason === "coin" && id !== flipper) errors.push(`${name(data, id)} didn't win the coin flip.`);
    else if (wentHome.includes(id)) {
      errors.push(wentHome.length > 1
        ? `${name(data, id)} was safe with ${SAFE_REASONS[reason]}, so their pair didn't go home.`
        : `${name(data, id)} was safe with ${SAFE_REASONS[reason]}, so didn't go home.`);
    }
  }
  // Whether a castaway was safe: themselves, or (voting in pairs) through their partner
  const isSafe = (id: number) => pairOf(id).some(member => safe.has(member));

  const rows: CardRow[] = [...flipRows];
  const received: { voter: number; row: CardRow }[] = [];
  if (card.outcome !== "rocks") {
    const correct = eventType(data, EVENT_TYPE.votedCorrectly, errors);
    const incorrect = eventType(data, EVENT_TYPE.votedIncorrectly, errors);
    const votes = new Map(entries(card.votes));
    for (const [id, reason] of safe) {
      if (reason === "shot" && votes.get(id) !== "shot") errors.push(`${name(data, id)} didn't play Shot in the Dark.`);
    }
    const extraVotes = new Map(entries(card.extraVotes).filter(([, target]) => target !== null && target !== undefined));
    for (const id of extraVotes.keys()) {
      if (!attendees.includes(id)) errors.push(`${name(data, id)} wasn't at this Tribal, so can't cast an extra vote at it.`);
    }
    // A vote for someone else at this Tribal: Voted correctly or incorrectly, and a received row for each castaway it was for
    const castVote = (voter: number, target: unknown, label: string) => {
      if (typeof target !== "number" || !attendees.includes(target) || target === voter) {
        errors.push(`${name(data, voter)}'s ${label} has to be for someone else at this Tribal.`);
      } else if (pairOf(voter).includes(target)) {
        errors.push(`${name(data, voter)} can't vote for their own pair.`);
      } else if (bootId !== null) {
        const vote = paired ? { details: pairName(target) } : { otherCastawayId: target };
        rows.push(row(voter, wentHome.includes(target) ? correct : incorrect, vote));
        // Everyone the vote was for (the whole pair, when voting in pairs) received it
        for (const member of pairOf(target)) {
          const type = eventType(data, isSafe(member) ? EVENT_TYPE.receivedNullifiedVote : EVENT_TYPE.receivedVote, errors);
          received.push({ voter, row: row(member, type, { otherCastawayId: voter }) });
        }
      }
    };
    for (const voter of attendees) {
      const target = votes.get(voter);
      if (target === undefined || target === null) errors.push(`Pick who ${name(data, voter)} voted for, or No vote.`);
      else if (target === "shot") {
        rows.push(row(voter, eventType(data, safe.get(voter) === "shot" ? EVENT_TYPE.shotSafe : EVENT_TYPE.shotNotSafe, errors)));
      } else if (target !== "none") castVote(voter, target, "vote");
      if (extraVotes.has(voter)) castVote(voter, extraVotes.get(voter), "extra vote");
    }
  }
  // Received votes after every vote, by voter name (a stable sort: a pair's rows stay in pair order)
  received.sort((a, b) => byName(name(data, a.voter), name(data, b.voter)));
  rows.push(...received.map(r => r.row));
  const out = eventType(data, card.outcome === "rocks" ? EVENT_TYPE.wentHomeOnRocks : EVENT_TYPE.votedOut, errors);
  if (errors.length) return { rows: [], errors };
  for (const id of wentHome) rows.push(row(id, out));
  return { rows, errors };
}

// Lost the coin flip: they go home, and that's the whole Tribal, so nothing else on the card can be filled in
function lostCoinFlipRows(card: Card, flipper: number, data: SeasonData, errors: string[]): Result {
  const votes = entries(card.votes).filter(([, target]) => target !== null && target !== undefined);
  if (votes.length) errors.push("No one votes when the coin flip is lost; clear the votes.");
  if (entries(card.safe).length) errors.push("No one is safe when the coin flip is lost; clear who was safe.");
  if (entries(card.pairs).length) errors.push("A lost coin flip isn't voted in pairs; clear the pairs.");
  const bootId = idOrNull(card.bootId);
  if (bootId !== null && bootId !== flipper) errors.push(`${name(data, flipper)} lost the coin flip, so ${name(data, bootId)} didn't go home.`);
  const lost = eventType(data, EVENT_TYPE.lostCoinFlip, errors);
  if (errors.length) return { rows: [], errors };
  return { rows: [row(flipper, lost)], errors };
}

// Won the coin flip: one row for the flipper, carrying the new idol they won. It's named, and created when the
// episode saves; an entered episode reopened names it by id, since the save made it (no one may hold it yet).
function wonCoinFlipRows(card: Card, flipper: number, data: SeasonData, game: GameState, errors: string[]): CardRow[] {
  const advantage = card.coinFlip.advantage;
  const won = eventType(data, EVENT_TYPE.wonCoinFlip, errors);
  if (typeof advantage === "number") {
    const idol = data.advantageById.get(advantage);
    if (!idol) errors.push("That idol isn't in this season.");
    else if (Object.values(game.held).flat().some(a => a.id === advantage)) errors.push(`Someone already holds ${idol.name}.`);
    if (errors.length) return [];
    return [row(flipper, won, { advantageId: advantage })];
  }
  const idol = typeof advantage === "string" ? advantage.trim() : "";
  if (!idol) errors.push("Name the idol they won.");
  else if (advantageNameTaken(idol, data, game)) errors.push(`This season already has an advantage named "${idol}"; give the idol another name.`);
  if (errors.length) return [];
  return [row(flipper, won, { newAdvantage: idol })];
}

// Whether a season's advantage, or one first found earlier this episode (not saved yet), already has this name
function advantageNameTaken(advantageName: string, data: SeasonData, game: GameState): boolean {
  const lower = advantageName.toLowerCase();
  return [...data.advantageById.values()].some(a => a.name.toLowerCase() === lower) ||
    Object.values(game.held).flat().some(a => a.name.toLowerCase() === lower);
}

// ── Exit, moments, Final Tribal ──────────────────────────────────────────────
const EXITS: Record<string, number> = { medevac: EVENT_TYPE.medicallyEvacuated, quit: EVENT_TYPE.quit, fire: EVENT_TYPE.lostFireMaking };

function exitRows(card: Card, data: SeasonData, game: GameState): Result {
  const errors: string[] = [];
  if (!EXITS[card.reason]) errors.push("Pick why they left.");
  const id = activeCastaway(card.castawayId, "who left", data, game, errors);
  const type = EXITS[card.reason] ? eventType(data, EXITS[card.reason], errors) : null;
  if (errors.length) return { rows: [], errors };
  return { rows: [row(id!, type!)], errors };
}

// An iconic moment carries what happened; crying is once per castaway per episode (checked across cards when
// the episode is previewed)
function momentRows(card: Card, data: SeasonData, game: GameState): Result {
  const errors: string[] = [];
  if (card.kind !== "iconic" && card.kind !== "cried") return { rows: [], errors: ["Pick the moment."] };
  const id = activeCastaway(card.castawayId, "the castaway", data, game, errors);
  const note = typeof card.note === "string" ? card.note.trim() : "";
  if (card.kind === "iconic" && !note) errors.push("Say what happened.");
  const type = eventType(data, card.kind === "iconic" ? EVENT_TYPE.hadIconicMoment : EVENT_TYPE.criedOnCamera, errors);
  if (errors.length) return { rows: [], errors };
  return { rows: [row(id!, type, { details: card.kind === "iconic" ? note : null })], errors };
}

// One Received a jury vote row per juror's vote, for the finalist (everyone still in the game), pointing at the
// juror (someone already out), then a Became Sole Survivor row for whoever got the most votes
function ftcRows(card: Card, data: SeasonData, game: GameState): Result {
  const errors: string[] = [];
  const votes = entries(card.votes).filter(([, finalist]) => finalist !== null && finalist !== undefined);
  if (!votes.length) errors.push("Enter the jury's votes.");
  const received = eventType(data, EVENT_TYPE.receivedJuryVote, errors);
  const won = eventType(data, EVENT_TYPE.soleSurvivor, errors);
  const rows: CardRow[] = [];
  const tally = new Map<number, number>();
  for (const [juror, finalist] of votes) {
    if (!game.out.includes(juror)) errors.push(`${name(data, juror)} is still in the game, so isn't on the jury.`);
    else if (typeof finalist !== "number" || game.out.includes(finalist) || !data.castawayById.has(finalist)) {
      errors.push(`${name(data, juror)}'s vote has to be for a finalist.`);
    } else {
      rows.push(row(finalist, received, { otherCastawayId: juror }));
      tally.set(finalist, (tally.get(finalist) ?? 0) + 1);
    }
  }
  const most = Math.max(...tally.values());
  const leaders = [...tally].filter(([, count]) => count === most).map(([id]) => id);
  if (leaders.length > 1) errors.push("The jury vote is tied.");
  if (errors.length) return { rows: [], errors };
  return { rows: [...rows, row(leaders[0], won)], errors };
}

// A row with only the columns set that most card rows use
function row(castawayId: number, eventType: EventType, extra: Partial<CardRow> = {}): CardRow {
  return {
    castawayId, eventType, otherCastawayId: null, advantageId: null, newAdvantage: null, tribeId: null,
    quantity: 1, details: null, ...extra,
  };
}

// An event type by id (_shared/event-types.ts); a missing one is a setup problem, reported on the card
function eventType(data: SeasonData, id: number, errors: string[]): EventType {
  const type = data.eventTypeById.get(id);
  if (!type) errors.push(`Event type ${id} is missing from the database.`);
  return type!;
}

// Names in alphabetical order, ignoring case. Compared by code point, not locale, so the order doesn't depend on the
// runtime (the migration that reordered received votes sorts the same way: lower(name) COLLATE "C").
function byName(a: string, b: string): number {
  const [x, y] = [a.toLowerCase(), b.toLowerCase()];
  return x < y ? -1 : x > y ? 1 : 0;
}

// A castaway's short name as the site shows it (_shared/short-names.ts), worked out once per season's data
const shortNamesBySeason = new WeakMap<SeasonData, Map<string, string>>();
function shortName(data: SeasonData, id: number): string {
  let short = shortNamesBySeason.get(data);
  if (!short) shortNamesBySeason.set(data, short = shortNames(data.castawayById.values()));
  const full = name(data, id);
  return short.get(full) ?? full;
}

function name(data: SeasonData, id: number): string {
  return data.castawayById.get(id)?.name ?? `castaway ${id}`;
}

// A castaway still in the game, or an error saying why not
function activeCastaway(value: unknown, label: string, data: SeasonData, game: GameState, errors: string[]): number | null {
  const id = idOrNull(value);
  if (id === null) errors.push(`Pick ${label}.`);
  else if (!data.castawayById.has(id)) errors.push(`That castaway isn't in this season.`);
  else if (game.out.includes(id)) errors.push(`${name(data, id)} is already out of the game.`);
  else return id;
  return null;
}

// A played advantage's result → the holder's row. Successful: it changed who went home, or protected someone who would
// otherwise have gone home. Wasted: played by choice, and it did nothing the holder couldn't have done without it.
// Forced: it had to be played (it would expire, or its rules say so) and didn't change who went home.
const PLAY_RESULT: Record<string, number> = {
  successful: EVENT_TYPE.playedAdvantageSuccessfully,
  wasted: EVENT_TYPE.wastedAdvantage,
  forced: EVENT_TYPE.forcedAdvantage,
};

// Advantage: found (an existing one nobody holds, or a new one by name), gave away (a Gave away row for the giver
// and a Received row for the recipient, each pointing at the other), played (successfully, wasted or forced, plus
// Had it played for or against them when played on someone else), or expired. An advantage is a number (advantages.id) or a string
// (the name of one first found this episode).
function advantageRows(card: Card, data: SeasonData, game: GameState): Result {
  const errors: string[] = [];
  const action = card.action;
  if (!["found", "gave", "played", "expired"].includes(action)) return { rows: [], errors: ["Pick what happened with the advantage."] };
  const holderId = activeCastaway(card.castawayId, "the castaway", data, game, errors);
  const advantage = card.advantage;
  const isNew = typeof advantage === "string" && advantage.trim() !== "";
  const advantageId = idOrNull(advantage);
  if (!isNew && advantageId === null) {
    errors.push(action === "found" ? "Pick the advantage, or name the new one." : "Pick the advantage.");
  }

  // Who holds it now: matched by id, or by name while it's new
  const holderOf = (): number | undefined => {
    for (const [id, list] of Object.entries(game.held)) {
      if (list.some(a => isNew ? a.id === null && a.name === advantage.trim() : a.id === advantageId)) return Number(id);
    }
  };
  const advantageName = isNew ? advantage.trim() : data.advantageById.get(advantageId!)?.name;
  const ref = { advantageId: isNew ? null : advantageId, newAdvantage: isNew ? advantage.trim() : null };

  if (action === "found") {
    if (isNew && [...data.advantageById.values()].some(a => a.name.toLowerCase() === advantage.trim().toLowerCase())) {
      errors.push(`This season already has an advantage named "${advantage.trim()}"; pick it from the list.`);
    } else if (!isNew && advantageId !== null && !data.advantageById.has(advantageId)) {
      errors.push("That advantage isn't in this season.");
    } else if ((isNew || advantageId !== null) && holderOf() !== undefined) {
      errors.push(`${name(data, holderOf()!)} already holds ${advantageName}.`);
    }
    const found = eventType(data, EVENT_TYPE.foundAdvantage, errors);
    if (errors.length) return { rows: [], errors };
    return { rows: [row(holderId!, found, ref)], errors };
  }

  // Gave, played and expired: the castaway has to hold it
  if (holderId !== null && (isNew || advantageId !== null) && holderOf() !== holderId) {
    errors.push(`${name(data, holderId)} doesn't hold ${advantageName ?? "that advantage"}.`);
  }

  if (action === "gave") {
    const recipientId = activeCastaway(card.recipientId, "who they gave it to", data, game, errors);
    if (recipientId !== null && recipientId === holderId) errors.push("They can't give an advantage to themselves.");
    const gave = eventType(data, EVENT_TYPE.gaveAwayAdvantage, errors);
    const received = eventType(data, EVENT_TYPE.receivedAdvantage, errors);
    if (errors.length) return { rows: [], errors };
    return {
      rows: [
        row(holderId!, gave, { ...ref, otherCastawayId: recipientId }),
        row(recipientId!, received, { ...ref, otherCastawayId: holderId }),
      ],
      errors,
    };
  }

  if (action === "played") {
    // No target: they played it for themselves (an extra vote, or an idol on themselves)
    const targetId = idOrNull(card.targetId);
    if (targetId !== null && targetId !== holderId) activeCastaway(targetId, "who it was played on", data, game, errors);
    const resultType = PLAY_RESULT[card.result];
    if (resultType === undefined) errors.push("Pick how the play turned out.");
    const played = resultType === undefined ? null : eventType(data, resultType, errors);
    const onOther = targetId !== null && targetId !== holderId;
    const onThem = onOther ? eventType(data, card.helpedTarget === false
      ? EVENT_TYPE.hadAdvantagePlayedAgainstThem : EVENT_TYPE.hadAdvantagePlayedForThem, errors) : null;
    if (errors.length) return { rows: [], errors };
    const rows = [row(holderId!, played!, { ...ref, otherCastawayId: onOther ? targetId : null })];
    if (onThem) rows.push(row(targetId!, onThem, { ...ref, otherCastawayId: holderId }));
    return { rows, errors };
  }

  // expired
  const expired = eventType(data, EVENT_TYPE.advantageExpired, errors);
  if (errors.length) return { rows: [], errors };
  return { rows: [row(holderId!, expired, ref)], errors };
}

// Custom row: exactly one events row, as filled in
function customRows(card: Card, data: SeasonData): Result {
  const errors: string[] = [];
  const eventTypeId = idOrNull(card.eventTypeId);
  const eventType = eventTypeId === null ? undefined : data.eventTypeById.get(eventTypeId);
  if (!eventType) errors.push(eventTypeId === null ? "Pick an event type." : `Unknown event type ${eventTypeId}.`);

  const castawayId = idOrNull(card.castawayId);
  if (castawayId === null) errors.push("Pick a castaway.");
  else if (!data.castawayById.has(castawayId)) errors.push("That castaway isn't in this season.");

  const otherCastawayId = idOrNull(card.otherCastawayId);
  if (otherCastawayId !== null && !data.castawayById.has(otherCastawayId)) errors.push("The other castaway isn't in this season.");
  if (otherCastawayId !== null && otherCastawayId === castawayId) errors.push("The other castaway can't be the same castaway.");

  const advantageId = idOrNull(card.advantage);
  if (advantageId !== null && !data.advantageById.has(advantageId)) errors.push("That advantage isn't in this season.");
  if (eventType?.advantageEffect && advantageId === null) errors.push(`"${eventType.name}" needs an advantage.`);

  const tribeId = idOrNull(card.tribeId);
  if (tribeId !== null && !data.tribeById.has(tribeId)) errors.push("That tribe isn't in this season.");
  // Starting tribe is the one tribe change that can have no tribe: someone who started the game without one (the
  // database allows it too, in check_event_fields)
  if (eventType?.changesTribe && eventType.id !== EVENT_TYPE.startingTribe && tribeId === null) {
    errors.push(`"${eventType.name}" needs a tribe.`);
  }

  const quantity = card.quantity ?? 1;
  if (typeof quantity !== "number" || !(quantity > 0)) errors.push("Quantity must be a positive number.");

  if (errors.length) return { rows: [], errors };
  const details = typeof card.details === "string" && card.details.trim() ? card.details.trim() : null;
  return { rows: [row(castawayId!, eventType!, { otherCastawayId, advantageId, tribeId, quantity, details })], errors: [] };
}

function idOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) ? value : null;
}

/**
 * Why `episode` can't be entered (or edited), or null if it can. A new episode has to be the one after the last
 * entered, so a season has no gaps; an edit has to be to an entered episode.
 */
export function episodeProblem(episode: number, maxEpisode: number, editing = false): string | null {
  if (editing) return episode <= maxEpisode ? null : `Episode ${episode} isn't entered yet, so there's nothing to edit.`;
  if (episode <= maxEpisode) return `Episode ${episode} is already entered.`;
  if (episode > maxEpisode + 1) return `Enter episode ${maxEpisode + 1} first.`;
  return null;
}

/** A new row shaped like season_events_readable, so it can be replayed with the saved ones */
export function toEventRow(row: CardRow, data: SeasonData, episode: number, seq: number): EventRow {
  const castaway = data.castawayById.get(row.castawayId)!;
  const tribe = row.tribeId === null ? null : data.tribeById.get(row.tribeId)!;
  const other = row.otherCastawayId === null ? null : data.castawayById.get(row.otherCastawayId)!;
  return {
    event_id: -seq,                              // not saved yet
    season: data.season,
    episode,
    seq,
    castaway_id: row.castawayId,
    castaway_first_name: castaway.firstName,
    castaway_last_name: castaway.lastName,
    category: row.eventType.category,
    event: row.eventType.name,
    event_type_id: row.eventType.id,
    changes_tribe: row.eventType.changesTribe,
    ends_game: row.eventType.endsGame,
    advantage_effect: row.eventType.advantageEffect,
    advantage_id: row.advantageId,
    advantage: row.advantageId === null ? row.newAdvantage : data.advantageById.get(row.advantageId)!.name,
    tribe_id: row.tribeId,
    tribe: tribe?.name ?? null,
    tribe_color: tribe?.color ?? null,
    other_castaway_id: row.otherCastawayId,
    other_castaway: other?.name ?? null,
    details: row.details,
    quantity: row.quantity,
    points: row.eventType.points * row.quantity,
  };
}
