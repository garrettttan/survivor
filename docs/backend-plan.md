# Backend plan: NestJS, Drizzle, Postgres on Neon

A from-scratch backend replacing Supabase (database, edge functions, sign-in). Garrett writes it by hand as practice. It
covers season 51 onward; seasons 47–50 are in the [appendix](#appendix-seasons-4750). Written 2026-12-23.

## Design

1. **Store what happened, calculate the rest.** Postgres holds each episode's events, once, in the shape the admin form
   edits. Points, ranks, tribe stints, placements and headlines are calculated on each read.
2. **Game rules are plain classes** that import nothing from Nest or Drizzle.
3. **One request per page**, returning the types in `next/src/api` with the changes below.
4. **A season has one league**, so the season number is the identifier. There are no drafts.

```
Controller ─► Service ─► SeasonRepository ─► Postgres
                ├─► domain: Season replays events ─► outcomes, points, standings
                └─► presenter: domain results ─► response types
```

```
next/            the React app
shared/          response types and event payload schemas, imported by both sides (npm workspace)
server/          npm workspace
  src/domain/    game rules
  src/db/        schema, connection, SeasonRepository
  src/seasons/   home and scoring        src/episodes/, src/castaways/   the detail pages
  src/entry/     admin load and save            src/auth/   sign-in, guard
  drizzle/       generated SQL migrations, committed
```

## Contract

| Endpoint | Returns or does |
| --- | --- |
| `GET /api/seasons` | `{ number }[]`, newest first |
| `GET /api/seasons/:number/home` | `HomeResponse`; `latest` works as the number |
| `GET /api/seasons/:number/scoring` | `ScoringCategory[]` |
| `GET /api/episodes/:id` | `EpisodeResponse` |
| `GET /api/castaways/:id` | `CastawayResponse` |
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Sign in, sign out, check |
| **Admin:** `POST /api/admin/seasons/:number/episodes` | Adds an episode with no events: `{ number, title, airDate }`. Returns its `id`. |
| **Admin:** `PUT /api/admin/episodes/:id` | Updates the same three fields |
| **Admin:** `GET /api/admin/episodes/:id/game-state?after=:eventId` | `GameStateResponse`: the game at the point where the event goes, which every event form needs. See [Event forms](#event-forms). |
| **Admin:** `GET /api/admin/events/:eventId` | `{ event: GameEventPayload, previousEventId: number \| null }`, for editing |
| **Admin:** `POST /api/admin/episodes/:id/events` | Adds an event after `after`, or first without it. Later events move down. |
| **Admin:** `PUT /api/admin/events/:eventId` | Updates the event. Its ID and position stay the same. |
| **Admin:** `DELETE /api/admin/events/:eventId` | Deletes the event |
| **Admin:** `PUT /api/admin/episodes/:id/event-order` | Reorders the episode's events: `{ eventIds: [12, 13, 40] }`, all of them, in their new order |

### Changes to the current types

- `fetchHome` and `fetchScoring` take a season.
- `teamId` and `teamName` on a castaway become `teams: { id, name }[]`: there can be several, or none.
- `tribe` on `Castaway` is optional: someone can start without one.
- `EpisodeEvent` gains `{ type: 'group', text, castaways, pointsEach? }` for tribe wins, swaps and merges.
- `points` on an `outcome` event is optional: some outcomes aren't scored.
- `castaway` on `CastawayEvent` becomes `castaways`, and `target` on a `votes` event becomes `targets`, because a pair vote is
  for two people.
- Pages show an error when a request fails, instead of "Loading" forever.

### Event forms

Added 2026-12-26. Each event has its own page, and every type shares the same routes and the same game state request.

| Page | URL |
| --- | --- |
| Add an event | `/admin/episodes/:id/events/new?type=tribeChange&after=12` |
| Edit an event | `/admin/episodes/:id/events/:eventId` |

`game-state` replays everything before that point, including earlier episodes, and returns:

```ts
export interface GameStateResponse {
  revision: number;   // sent back when saving
  tribes: { id: number; name: string; color: string }[];
  castaways: { id: number; name: string; tribeId: number | null }[];   // only those still in
  // advantages: added when a form needs them
}
```

| Name | Where | What it is |
| --- | --- | --- |
| `GameState` | `server/src/domain/game-state.ts` | The class with the rules. IDs only, never sent to the browser. |
| `GameStateResponse` | `shared/src/game-state.ts` | The JSON the endpoint returns, with names and colors |
| `toGameStateResponse(state, castaways, tribes)` | `server/`, outside `domain/` | Builds the response from a `GameState` |

The endpoint is a method on `AdminEpisodesController`.

`after` is the event the new one follows. Without it, the state is from the start of the episode:

| Where the event goes | `after` |
| --- | --- |
| First, or the episode has no events | left out |
| After event X | X's ID |
| Last | the last event's ID |
| Editing event X | X's `previousEventId`, left out when it's `null` |

- **Always send `after` for "Last"** when the episode has events. Leaving it out puts the event first.
- **`404` if `after` isn't an event in that episode**, rather than falling back to the start.
- **`AdminEpisodeResponse` needs each event's ID in `eventGroups`**, for the add event sheet's positions, the edit links and
  reordering. It also needs `revision`, for reordering and deleting.
- **Why one request for all types:** the forms need nearly the same data, and all of it comes from one replay. It can't be
  loaded once for the whole episode, because it depends on where the event goes.

**Still to decide**

- Where warnings go, such as a vote from someone who lost theirs. A save only returns errors.

### Text

Presenters write all display text, such as "Found ◆ Extra vote"; domain classes return facts.

- **Headlines, home page:** who went out, then the merge if there was one, else who scored most.
- **Headlines, episode page:** who won immunity, then who went out with the vote count.
- **`placement` and `note`:** "7th out", or for a finished season "Sole Survivor" and "Finalist".

### Errors

Always `{ status, message, errors? }`.

| Status | When |
| --- | --- |
| `400` | Fails its Zod schema |
| `401` | Not signed in, or wrong password |
| `404` | No such season, episode or castaway. The frontend turns it into the `null` its pages already handle. |
| `409` | The season was saved since the form loaded |
| `422` | Breaks a game rule, or the season already has an episode with that number. `errors` lists `{ episodeNumber, eventIndex, message }`. |

### Sign-in

One admin, one password, no accounts or tables. A guard protects every admin endpoint.

- `ADMIN_PASSWORD_HASH` is an environment variable, never in git. Hash with `scrypt` and a random salt from Node's `crypto`,
  compare with `timingSafeEqual`. A small script makes the hash.
- The session is a cookie holding only a 30-day expiry, signed with `SESSION_SECRET`; changing the secret signs out every
  device. It's `HttpOnly`, `Secure` and `SameSite=Strict`.
- The password must be long and random: failed attempts can't be counted in memory across several server copies.

## Database

| Table | Columns | Constraints |
| --- | --- | --- |
| `seasons` | `number`, `revision` | PK `number`; `revision` goes up on every save |
| `tribes` | `id`, `season_number`, `name`, `color` | unique (`season_number`, `name`) |
| `castaways` | `id`, `season_number`, `first_name`, `last_name`, `nickname?` | unique (`season_number`, `id`) |
| `teams` | `id`, `season_number`, `name`, `winner_pick_id?` | unique (`season_number`, `name`); pick is in the same season |
| `roster_spots` | `season_number`, `team_id`, `castaway_id` | PK (`team_id`, `castaway_id`); both are in the same season |
| `episodes` | `id`, `season_number`, `number`, `title`, `air_date` | unique (`season_number`, `number`) |
| `game_events` | `id`, `episode_id`, `position`, `type`, `payload` (jsonb) | unique (`episode_id`, `position`); deleted with the episode |
| `scoring_rules` | `season_number`, `outcome_type`, `points` (numeric: 0.5 exists) | PK (`season_number`, `outcome_type`) |

- "Same season" is a two-column foreign key, such as (`season_number`, `castaway_id`).
- **An event's `id` says which one it is, and `position` says where it goes.** IDs aren't in order and can have gaps. Editing and
  reordering keep the `id`, so links and `after` still work.
- **Outcome types are a constant in code** (key, name, category, description), since code must know them anyway.
- **Advantages have no table.** The event that finds one gives it a UUID, name and kind; later events use the UUID.
- **Postgres can't check IDs inside `payload`.** Zod checks its shape and the replay rejects IDs from outside the season.
  Changing a payload's shape later needs a migration of saved ones.

## Event payloads

A Zod discriminated union on `type`, in `shared/`.

| `type` | Payload |
| --- | --- |
| `tribeChange` | `kind`: `start` or `swap` with `placements: { castawayId, tribeId \| null }[]`; `merge` with `tribeId`; `move` with `castawayId`, `tribeId` |
| `challenge` | `prize` (`immunity`, `reward`, `both`), `satOutIds`, `broughtOnRewardIds`, and `format`: `tribe` with `firstTribeId`, `secondTribeId?`; `individual` with `winnerId`; `teams` with `teams: { castawayIds, place }[]` |
| `tribalCouncil` | `tribeId`, `result` (`voted`, `rocks`, `consensus`, `coinFlip`), `eliminatedId`, `joinsJury`, `votes: { voterId, targetId, isExtra }[]`, `shotInTheDarkIds`, `safe: { castawayId, reason }[]`, `pairs: number[][]`, `coinFlip?: { castawayId, won, advantage? }` |
| `advantage` | `castawayId` and `action`: `found` with `advantage: { id, name, kind }`; `gave` with `advantageId`, `recipientId`; `played` with `advantageId`, `targetId \| null`, `helpedTarget?`, `result` (`successful`, `wasted`, `forced`); `expired` with `advantageId` |
| `journey` | `castaways: { castawayId, advantage?, lostVote }[]`, everyone who went |
| `fireMaking` | `winnerId`, `loserId`, `joinsJury` |
| `exit` | `castawayId`, `reason` (`medevac`, `quit`, `votedOut`), `joinsJury` |
| `moment` | `castawayId`, `kind` (`iconic`, `cried`), `note?` |
| `finalTribal` | `votes: { jurorId, finalistId }[]`, `winnerId` |
| `manualPoints` | `castawayId`, `points`, `note?` |

Only older seasons use `manualPoints`, the `votedOut` exit, and a `finalTribal` with no votes.

`supabase/functions/episode-entry/cards.ts` is the reference for existing rules, including pairs, coin flips, extra votes and
Shot in the Dark. Copy the rules, not the structure. New rules:

- **Fire making** replaces the vote at the final four. Exactly four must still be in, and the loser goes out.
- **Journeys:** an advantage won here scores as found, so it gets no separate `found` event. A lost vote lasts until that
  castaway's next Tribal; a vote from them there is a warning, not an error, because an extra vote could allow it.
- **Jury:** `joinsJury` sits on whichever event sends someone out, and covers both members of a pair. The form can default it
  on after the first juror. Only jurors vote at `finalTribal`.
- **Not scored for now:** winning fire making, going on a journey, losing a vote, joining the jury. A `scoring_rules` row
  turns one on for that season.

## Domain classes

| Class | Job |
| --- | --- |
| `GameState` | The game at one moment |
| `GameEvent` | Abstract, with one subclass per payload type |
| `Season` | Replays every episode in order; collects outcomes and errors, and records tribe stints, exits in order (which gives "7th out") and who held each advantage |
| `ScoringRules` | An outcome's points this season |
| `Standings` | Team points per episode, running totals, ranks, rank changes |

```ts
export abstract class GameEvent {
  /** Problems that stop this event from being saved. Empty when it's valid. */
  abstract validate(state: GameState): string[];

  /** Updates the state and returns what each castaway did. Only called once validate passes. */
  abstract apply(state: GameState): Outcome[];
}
```

### GameState

Only what the next event needs to check itself. `Season` records history (tribe stints, exits, who held each advantage) by
comparing the state before and after each event. Method bodies are left out. It knows nothing about JSON: see
[Event forms](#event-forms) for what the admin forms get.

```ts
interface CastawayStatus {
  isIn: boolean;
  tribeId: number | null;      // null: not on a tribe
  onJury: boolean;
  lostNextVote: boolean;       // from a journey; cleared at their next Tribal
}

interface Advantage {
  id: string;
  name: string;
  kind: 'idol' | 'extraVote' | 'other';
}

/** Facts that only matter until the episode ends. */
interface EpisodeFacts {
  extraVotePlayerIds: Set<number>;   // only they can cast an extra vote at Tribal
  criedIds: Set<number>;             // crying counts once per episode
}

export class GameState {
  private readonly castaways: Map<number, CastawayStatus>;
  private readonly advantages: Map<string, Advantage & { holderId: number | null }>;   // null: played or expired
  private episodeFacts: EpisodeFacts;

  // Questions, used by validate() and by Season to record history
  isIn(castawayId: number): boolean;
  activeIds(): number[];
  tribeOf(castawayId: number): number | null;    // null: not on a tribe
  membersOf(tribeId: number): number[];          // only those still in
  holderOf(advantageId: string): number | null;
  isOnJury(castawayId: number): boolean;
  hasLostNextVote(castawayId: number): boolean;
  hasPlayedExtraVote(castawayId: number): boolean;
  hasCried(castawayId: number): boolean;

  // Changes, used by apply()
  moveToTribes(placements: { castawayId: number; tribeId: number | null }[]): void;    // everyone leaves before anyone joins,
                                                 // or people crossing in a swap look like tribemates
  eliminate(castawayId: number, joinsJury: boolean): void;
  addAdvantage(advantage: Advantage, holderId: number): void;
  setAdvantageHolder(advantageId: string, holderId: number | null): void;
  loseNextVote(castawayId: number): void;
  clearLostVotes(castawayIds: number[]): void;
  recordExtraVotePlayed(castawayId: number): void;
  recordCried(castawayId: number): void;

  /** Clears episodeFacts. Season calls it before each episode. */
  startEpisode(): void;
}
```

### Outcomes

A fact about one castaway, produced by the replay. Outcomes are never stored, so their shape can change freely. `ScoringRules`
looks up points by `type`, except `manualPoints`, which carries its own. Presenters `switch` on `type` with an exhaustiveness
check, so a new type shows where its text is missing.

Outcomes are only for scoring and display. `validate`, `apply` and the history `Season` records never read them, so adding,
renaming or removing a type can't change the facts of the game. Starting tribes, swaps and moves have no outcome, since they
never score: `apply` moves the castaways and returns `[]`, and their stints show the tribes. The episode page's swap and move
lines come from the `tribeChange` event, not from stints, because someone who stays on their tribe in a swap has no new stint.

```ts
export type Outcome = { castawayId: number } & (
  // Tribes
  | { type: 'merged'; tribeId: number }
  // Challenges
  | { type: 'wonIndividualImmunity' | 'wonIndividualReward' | 'broughtOnReward' | 'satOut' }
  | { type: 'wonTeamImmunity' | 'wonTeamImmunitySecond' | 'wonTeamReward' | 'wonTeamRewardSecond' }
  // Votes. Two targets when castaways vote in pairs: still one outcome, so it scores once.
  | { type: 'votedCorrectly' | 'votedIncorrectly'; targetIds: number[] }
  | { type: 'receivedVote' | 'receivedNullifiedVote' | 'receivedJuryVote'; voterId: number }
  | { type: 'shotInTheDarkSafe' | 'shotInTheDarkNotSafe' }
  // Advantages. No target: they played it for themselves.
  | { type: 'foundAdvantage' | 'advantageExpired' | 'wonCoinFlip'; advantageId: string }
  | { type: 'gaveAdvantage' | 'receivedAdvantage'; advantageId: string; otherCastawayId: number }
  | { type: 'playedAdvantageSuccessfully' | 'wastedAdvantage' | 'forcedAdvantage'; advantageId: string; targetId?: number }
  | { type: 'hadAdvantagePlayedForThem' | 'hadAdvantagePlayedAgainstThem'; advantageId: string; playedById: number }
  // Leaving the game, and how it ends
  | { type: 'votedOut' | 'wentHomeOnRocks' | 'lostCoinFlip' | 'medicallyEvacuated' | 'quit' }
  | { type: 'wonFireMaking' | 'lostFireMaking'; opponentId: number }
  | { type: 'joinedJury' | 'becameSoleSurvivor' }
  // Everything else
  | { type: 'wentOnJourney' | 'lostVote' | 'criedOnCamera' }
  | { type: 'hadIconicMoment'; note: string }
  | { type: 'manualPoints'; points: number }
);
```

## Saving events

Reads load the whole season, replay it and present it; at a few hundred outcomes, that's cheap. Adding, editing, deleting and
reordering all send the `revision` the page loaded with, and are one transaction:

1. Lock the season's row (`select ... for update`).
2. If `revision` differs from the one sent: `409`.
3. Make the change to `game_events`.
4. Replay the whole season, so a change that breaks a later event is caught.
5. If any event has an error: roll back, `422`.
6. Add one to `revision`, commit.

- **A reorder is saved all at once**, because moving one event at a time can pass through an order that breaks the rules.
- **Positions change in two steps.** Postgres checks the unique (`episode_id`, `position`) row by row, so swapping 1 and 2 fails
  partway. Set temporary negative positions first, then the real ones. Adding an event in the middle needs this too.
- **Editing an episode's details follows the same steps**, because changing its number changes the order episodes replay in.
  Adding one doesn't need `revision` or a replay, since it has no events yet.

## Hosting

- **Vercel** runs the React app and [the Nest app](https://vercel.com/docs/frameworks/backend/nestjs) on one domain through
  [Services](https://vercel.com/docs/services), so there's no CORS. Services is in beta; the fallback is two projects with a
  rewrite for `/api`.
- **Neon** has a `production` and a `dev` branch. The app uses the pooled connection string with `pg` and
  [`attachDatabasePool`](https://neon.com/docs/guides/vercel-connection-methods). Migrations use the
  [direct one](https://neon.com/docs/connect/connection-pooling). The free plan
  [sleeps after five idle minutes](https://neon.com/docs/introduction/plans), which slows the next visit.
- **Migrations:** `drizzle-kit generate`, review the SQL in the PR, then run `drizzle-kit migrate` by hand: on `dev` while
  building, on `production` before merging code that needs it.
- **No caching at first.** Never cache seasons in memory: Vercel can run several copies, and a save only clears one. If pages
  feel slow, cache public reads briefly on Vercel's CDN; edits then take that long to appear.

**Packages** (versions as of 2026-12-23): NestJS 12.7.6, `drizzle-orm` 0.45.4 and `drizzle-kit` 0.31.11 (not the 1.0 release
candidate), `pg` 8.23.1, `@vercel/functions` 4.0.7, `zod` 4.6.7, `vitest` 5.1.2. Nest 12 checks Zod schemas itself, but only
once [`StandardSchemaValidationPipe`](https://docs.nestjs.com/application/validation) is registered in `main.ts`.

## Testing

- **Domain:** most tests, with no database. One file per event type, covering its rules and errors.
- **Repository and save:** real Postgres, in Docker locally and a service container in CI. Rollback, `409`, same-season keys.
- **Endpoints:** one success per route, plus `400`, `401`, `404` and `422`.

## Build order

One PR each, at most 200–300 changed lines, not counting lockfiles and generated SQL.

**Phase 1: deploy something small.** The beta hosting, shared package and database connection are the likeliest to go wrong.

1. `server/` with `GET /api/health`, Vitest and a CI job. If Nest can't build with the repo's TypeScript 7, `server/` pins its
   own version.
2. `shared/`, with the response types moved out of `next/src/api`. No behavior change.
3. Vercel project for both apps. The Vite base path depends on the host, so GitHub Pages keeps working.
4. Drizzle, Neon, the `seasons` table, `GET /api/seasons`. First add `.env` to `.gitignore`; it isn't there today.

**Phase 2: game rules**

5. Payload schemas
6. `GameState`, `GameEvent`, `TribeChange`, `Exit`, `FireMaking`
7. `Challenge`
8. `AdvantageEvent`, `Journey`, `Moment`, `ManualPoints`
9. `TribalCouncil`: votes, rocks, consensus, who was safe
10. `TribalCouncil`: extra votes, Shot in the Dark, pairs, coin flips
11. `FinalTribal`, `Season`, `ScoringRules`
12. `Standings`

**Phase 3: public reads**

13. The other tables, `SeasonRepository`, and a script that checks and loads a season from a JSON file: castaways, tribes,
    teams, rosters and scoring. New seasons are set up this way too.
14. Scoring endpoint and the error shape
15. Home endpoint
16. Episode endpoint
17. Castaway endpoint
18. Frontend: real requests and an error state

**Phase 4: import season 51**

19. A script that turns Supabase data into PR 13's JSON. Details added by hand (titles, air dates, journeys, jury) live in
    their own file and are merged in, so it can run again. An added journey replaces the `found` event for its advantage.
20. A test that points match the old backend's, per castaway per episode

The public site can now go live. Until phase 6, enter episodes on the current admin page and rerun the import after each.

**Phase 5: episode entry**

21. Sign-in endpoints, guard and hashing script
22. Game state and saved event endpoints
23. Add an episode and edit its details
24. Add, edit and delete an event
25. Reorder events

The React admin page needs its own plan; it has no design yet.

**Phase 6: switch over.** Import one last time and start using the new admin page. Keep the Supabase tables read-only for a
while, then delete `supabase/`, `admin.html`, `js/` and the old `index.html`. Keep the Supabase project itself: it also holds
`cookie_exchange_entries`.

## Appendix: seasons 47–50

These use the same import script, after season 51. Titles, air dates and fire-making winners are added by hand.

### Seasons 47–49: points without events

They recorded one number per castaway per episode, plus exits, merges, starting tribes and the winner. There are no votes,
challenges, advantages or swaps, so tribemates may be incomplete unless swaps are added.

| Today's rows | Become |
| --- | --- |
| Episode points | `manualPoints` |
| Voted out, Medically evacuated | `exit` |
| Lost fire-making | `fireMaking` |
| Starting tribe, Merged | `tribeChange` |
| Became Sole Survivor | `finalTribal` with no votes |

Three displays differ:

- **Castaway page:** each episode's points are one row, "Points this episode".
- **Episode page:** "What happened" leaves out `manualPoints`; the team totals are already above it.
- **Scoring rules button:** hidden when a season has no `scoring_rules`.

Real events can replace the points later, best a whole season at once. Keeping both counts them twice.

### Season 47: ghosts

Aditi, Garrett and Sydney had two castaways where other teams had three, so each got a ghost: the team's average per castaway,
added every episode. It won't be used again, but dropping it would change five of the seven places. Before importing season 47,
one PR:

1. Adds `ghost_count` to `teams`, 0 by default.
2. Multiplies a team's episode points in `Standings` by `(members + ghosts) / members`.
3. Tests the result: Jasmine 61, Andrew 35, Sydney 33, Aditi 31.5, Amie 27, Garrett 19.5, Kevin 19.

Ghosts don't appear in rosters or member counts, so those three rosters add up to less than their team's total.

### Season 50: events with gaps

`rebuild.ts` recreates its cards. Also added by hand: journeys, the jury, and 32 rows that don't rebuild (the votes at every
Tribal, who cast each jury vote, three challenges). The added votes score, so its totals will differ from today's; the
comparison test has to allow for that.
