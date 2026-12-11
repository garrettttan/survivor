// Tests for playing edits forward (episode-entry/edit.ts): against season 51, and a small made-up season.
//
//   deno test --allow-read=supabase/functions supabase/functions/tests/

import { assertEquals } from "jsr:@std/assert@1";
import type { EventRow } from "../_shared/replay.ts";
import type { Card, SeasonData } from "../episode-entry/cards.ts";
import { episodeCards, playEdit, playEpisode, type Lookups } from "../episode-entry/edit.ts";
import { EVENT_TYPE as E } from "../_shared/event-types.ts";
import { testType, testTypes } from "./event-types.ts";
import { fixtureSeasons } from "./fixture-season.ts";

// ── Season 51: opening an episode and saving it unchanged changes nothing ────
const s51 = fixtureSeasons().find(s => s.data.season === 51)!;
const lookups51: Lookups = { tribeIdByName: s51.tribeIdByName, advantageIdByName: s51.advantageIdByName };

for (const episode of [...new Set(s51.events.map(e => e.episode))]) {
  Deno.test(`season 51: episode ${episode} saved as rebuilt changes nothing, here or later`, () => {
    const { cards } = episodeCards(episode, s51.events, new Map(), s51.data, lookups51);
    const edit = playEdit(episode, cards, s51.events, new Map(), s51.data, lookups51);
    assertEquals(edit.played.errors, []);
    assertEquals(edit.changes, { added: [], removed: [] });
    for (const later of edit.later) {
      assertEquals(later.played.errors, [], `episode ${later.episode}`);
      assertEquals(later.changes, { added: [], removed: [] }, `episode ${later.episode}`);
    }
    assertEquals(edit.later.map(l => l.episode), [...new Set(s51.events.map(e => e.episode))].filter(e => e > episode));
  });
}

// ── A made-up season: Red (Ann, Bea) and Blue (Cal, Dee) ─────────────────────
const NAMES = ["Ann", "Bea", "Cal", "Dee"];
const data: SeasonData = {
  season: 97,
  castawayById: new Map(NAMES.map((n, i) => [i + 1, { id: i + 1, firstName: n, lastName: "X", name: n, nickname: null }])),
  tribeById: new Map([[10, { id: 10, name: "Red", color: "#b91c1c" }], [11, { id: 11, name: "Blue", color: "#0284c7" }]]),
  eventTypeById: testTypes([E.startingTribe, E.wonTeamImmunity, E.satOutOfChallenge, E.votedCorrectly, E.votedIncorrectly,
    E.votedOut, E.foundAdvantage, E.receivedVote, E.receivedNullifiedVote, E.wonCoinFlip, E.playedAdvantageSuccessfully,
    E.forcedAdvantage, E.hadAdvantagePlayedAgainstThem]
    .map(id => testType(id, { advantageEffect: id === E.foundAdvantage || id === E.wonCoinFlip ? "gain"
      : id === E.playedAdvantageSuccessfully || id === E.forcedAdvantage ? "lose" : null, points: 1 }))),
  advantageById: new Map([[100, { id: 100, name: "Idol" }], [101, { id: 101, name: "Extra vote (Blue)" }]]),
};
const lookups: Lookups = { tribeIdByName: new Map([["Red", 10], ["Blue", 11]]),
  advantageIdByName: new Map([["Idol", 100], ["Extra vote (Blue)", 101]]) };

const start = (moves: Record<number, number>): Card => ({ type: "tribeChange", kind: "start", moves, castawayId: null, tribeId: null });
const redImmunity: Card = { type: "challenge", prize: "immunity", format: "tribe", first: 10, second: null, teamCount: 2,
  teams: {}, satOut: [], broughtOnReward: [] };

// The saved rows the episodes' cards make, played one after another
function saved(...episodes: Card[][]): EventRow[] {
  const events: EventRow[] = [];
  episodes.forEach((cards, i) => {
    const played = playEpisode(cards, i + 1, data, lookups, events);
    assertEquals(played.errors, []);
  });
  return events;
}
const who = (rows: { castawayId: number; eventType: string }[]) => rows.map(r => `${NAMES[r.castawayId - 1]} ${r.eventType}`);

Deno.test("an edit carries forward: a later challenge's winners follow the edited tribes", () => {
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 })], [redImmunity]);
  // Ann and Cal start on each other's tribe instead
  const edit = playEdit(1, [start({ 1: 11, 2: 10, 3: 10, 4: 11 })], events, new Map(), data, lookups);
  assertEquals(edit.played.errors, []);
  assertEquals(who(edit.changes.added).sort(), ["Ann Starting tribe", "Cal Starting tribe"]);
  assertEquals(who(edit.changes.removed).sort(), ["Ann Starting tribe", "Cal Starting tribe"]);
  // Red won immunity in episode 2: now Bea and Cal, not Ann and Bea
  const [ep2] = edit.later;
  assertEquals(ep2.played.errors, []);
  assertEquals(who(ep2.changes.added), ["Cal Won team immunity"]);
  assertEquals(who(ep2.changes.removed), ["Ann Won team immunity"]);
});

Deno.test("an edit that breaks a later Tribal says so, in that episode", () => {
  // Episode 2: Blue's Tribal, Cal and Dee voting each other out, Dee going home
  const tribal: Card = { type: "tribal", tribeId: 11, outcome: "voted", bootId: 4, votes: { 3: 4, 4: 3 } };
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 })], [tribal]);
  // Ann starts on Blue too, so she's at that Tribal with no vote
  const edit = playEdit(1, [start({ 1: 11, 2: 10, 3: 11, 4: 11 })], events, new Map(), data, lookups);
  assertEquals(edit.played.errors, []);
  assertEquals(edit.later[0].played.errors, [{ card: 0, message: "Pick who Ann voted for, or No vote." }]);
});

Deno.test("stored cards are used as stored, with a new advantage now named by its id", () => {
  const found: Card = { type: "advantage", action: "found", castawayId: 1, advantage: "Idol", recipientId: null,
    targetId: null, result: null, helpedTarget: true };
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 })], [{ ...found, advantage: 100 }]);
  const stored = new Map([[2, [found]]]);
  const cards = episodeCards(2, events, stored, data, lookups);
  assertEquals(cards.rebuilt, false);
  assertEquals(cards.cards, [{ ...found, advantage: 100 }]);
  // Without stored cards, the episode is rebuilt from its rows
  assertEquals(episodeCards(2, events, new Map(), data, lookups).rebuilt, true);
});

Deno.test("a reopened coin flip names the idol it won by id, and saving it unchanged changes nothing", () => {
  const flip = (advantage: string | number): Card => ({ type: "tribal", tribeId: 10, outcome: "voted", bootId: 2,
    votes: { 1: 2, 2: 1 }, safe: { 1: "coin" }, pairs: {}, coinFlip: { castawayId: 1, won: true, advantage } });
  // Saved, the idol it won is advantage 100 ("Idol")
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 })], [flip(100)]);
  const stored = new Map([[2, [flip("Idol")]]]);
  const { cards } = episodeCards(2, events, stored, data, lookups);
  assertEquals(cards, [flip(100)]);
  const edit = playEdit(2, cards, events, stored, data, lookups);
  assertEquals(edit.played.errors, []);
  assertEquals(edit.changes, { added: [], removed: [] });
});

// ── Extra votes ──────────────────────────────────────────────────────────────
const advantageCard = (action: string, advantage: number): Card => ({ type: "advantage", action, castawayId: 3, advantage,
  recipientId: null, targetId: null, result: "successful", helpedTarget: true });
const blueTribal = (extraVotes: Record<number, number>): Card =>
  ({ type: "tribal", tribeId: 11, outcome: "voted", bootId: 4, votes: { 3: 4, 4: 3 }, safe: {}, extraVotes });

Deno.test("an extra vote played earlier in the episode is a second vote row, which scores again", () => {
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 }), advantageCard("found", 101)]);
  const played = playEpisode([advantageCard("played", 101), blueTribal({ 3: 4 })], 2, data, lookups, [...events]);
  assertEquals(played.errors, []);
  assertEquals(who(played.rows.map(r => ({ castawayId: r.castawayId, eventType: r.eventType.name }))), [
    "Cal Played advantage successfully", "Cal Voted correctly", "Cal Voted correctly", "Dee Voted incorrectly",
    "Dee Received a vote", "Dee Received a vote", "Cal Received a vote", "Dee Voted out",
  ]);
});

Deno.test("an extra vote needs an extra vote played before the Tribal, and each one is cast once", () => {
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 }), advantageCard("found", 101), { ...advantageCard("found", 100), castawayId: 4 }]);
  const errorsOf = (cards: Card[]) => playEpisode(cards, 2, data, lookups, [...events]).errors;
  assertEquals(errorsOf([blueTribal({ 3: 4 })]), [{ card: 0, message: "Cal didn't play an extra vote before this Tribal." }]);
  // Played after the Tribal
  assertEquals(errorsOf([blueTribal({ 3: 4 }), advantageCard("played", 101)]),
    [{ card: 0, message: "Cal didn't play an extra vote before this Tribal." }]);
  // An idol isn't an extra vote
  assertEquals(errorsOf([{ ...advantageCard("played", 100), castawayId: 4 }, blueTribal({ 4: 3 })]),
    [{ card: 1, message: "Dee didn't play an extra vote before this Tribal." }]);
});

Deno.test("an episode with an extra vote rebuilds from its rows as the same cards", () => {
  const cards = [advantageCard("played", 101), blueTribal({ 3: 4 })];
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 }), advantageCard("found", 101)], cards);
  const rebuilt = episodeCards(2, events, new Map(), data, lookups);
  assertEquals(rebuilt.fallbacks, []);
  const [, tribal] = rebuilt.cards;
  assertEquals([tribal.votes, tribal.extraVotes], [{ 3: 4, 4: 3 }, { 3: 4 }]);
  assertEquals(playEdit(2, rebuilt.cards, events, new Map(), data, lookups).changes, { added: [], removed: [] });
});

Deno.test("a forced extra vote still gives a second vote at Tribal", () => {
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 }), advantageCard("found", 101)]);
  const forced = { ...advantageCard("played", 101), result: "forced" };
  assertEquals(playEpisode([forced, blueTribal({ 3: 4 })], 2, data, lookups, [...events]).errors, []);
});

Deno.test("a forced play against someone rebuilds from its rows as the same card", () => {
  const card = { ...advantageCard("played", 100), targetId: 4, result: "forced", helpedTarget: false };
  const events = saved([start({ 1: 10, 2: 10, 3: 11, 4: 11 }), advantageCard("found", 100)], [card]);
  const rebuilt = episodeCards(2, events, new Map(), data, lookups);
  assertEquals(rebuilt.fallbacks, []);
  assertEquals(rebuilt.cards, [card]);
});
