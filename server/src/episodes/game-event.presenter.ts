import type { CastawayRef } from 'shared/castaway';
import type { OutcomeDisplay, TextPart } from 'shared/episode';
import type { GameEventPayload } from 'shared/game-event';
import type { Tribe } from 'shared/tribe';
import { type CastawayName, getShortNames } from '../castaways/castaway-short-names.js';
import type { GameState } from '../domain/game-state.js';
import type { Outcome } from '../domain/outcome.js';
import type { ScoringRules } from '../domain/scoring-rules.js';

/** Received votes are only for castaway pages. Episode pages show the same votes by who cast them. */
type EpisodeOutcome = Exclude<Outcome, { outcomeType: 'receivedVote' | 'receivedNullifiedVote' }>;

export class PresenterContext {

  readonly castawayIdToName: Map<number, string>;
  readonly tribeIdToTribe: Map<number, Tribe>;

  /** `state` is the game after the whole season's events, so anyone out by now shows as eliminated in every episode. */
  constructor(castaways: CastawayName[], tribes: Tribe[], readonly state: GameState) {
    this.castawayIdToName = getShortNames(castaways);
    this.tribeIdToTribe = new Map(tribes.map(t => [t.id, t]));
  }
}

export function toEventLabel(payload: GameEventPayload): string {
  switch (payload.eventType) {
    case 'tribeChange':
      switch (payload.tribeChangeType) {
        case 'start':
          return 'Starting tribes';
        case 'swap':
          return 'Tribe swap';
        case 'merge':
          return 'Merge';
        case 'move':
          return 'Tribe change';
      }
    case 'moment':
      switch (payload.momentType) {
        case 'cried':
          return 'Moment';
        case 'iconic':
          return 'Iconic moment';
      }
    case 'challenge':
      switch (payload.prize) {
        case 'immunity':
          return 'Immunity challenge';
        case 'reward':
          return 'Reward challenge';
        case 'both':
          return 'Immunity & reward challenge';
      }
    case 'advantage':
      return 'Advantage';
    case 'tribalCouncil':
      return 'Tribal Council';
  }
}

/** For episode pages. Leaves out points when there are no `scoringRules`. */
export function toOutcomeDisplays(
  context: PresenterContext, outcomes: Outcome[], scoringRules?: ScoringRules,
): OutcomeDisplay[] {
  return outcomes
    .filter(isEpisodeOutcome)
    .map(o => ({ ...toOutcomeDisplay(context, o), points: scoringRules?.pointsFor(o.outcomeType) }));
}

function isEpisodeOutcome(outcome: Outcome): outcome is EpisodeOutcome {
  return outcome.outcomeType !== 'receivedVote' && outcome.outcomeType !== 'receivedNullifiedVote';
}

function toOutcomeDisplay(context: PresenterContext, outcome: EpisodeOutcome): OutcomeDisplay {
  const castaways = outcome.castawayIds.map(id => toCastawayRef(context, id));
  switch (outcome.outcomeType) {
    case 'startedOnTribe':
    case 'swappedToTribe': {
      const text: TextPart[] = outcome.tribeId === null
        ? ['No tribe']
        : [toTribePart(context, outcome.tribeId)];
      return { text, castaways };
    }
    case 'movedToTribe':
      return { text: ['Moved to ', toTribePart(context, outcome.tribeId)], castaways };
    case 'madeMerge':
      return { text: ['Merged into ', toTribePart(context, outcome.tribeId)], castaways };
    case 'wonIndividualImmunity':
      return { text: ['Won individual immunity'], castaways };
    case 'wonIndividualReward':
      return { text: ['Won individual reward'], castaways };
    case 'wonTeamImmunity':
      return { text: toTeamWinText(context, outcome.tribeId, 'immunity'), castaways };
    case 'wonTeamImmunitySecond':
      return { text: toTeamWinText(context, outcome.tribeId, 'immunity (2nd place)'), castaways };
    case 'wonTeamReward':
      return { text: toTeamWinText(context, outcome.tribeId, 'reward'), castaways };
    case 'wonTeamRewardSecond':
      return { text: toTeamWinText(context, outcome.tribeId, 'reward (2nd place)'), castaways };
    case 'broughtOnReward':
      return { text: ['Brought on reward'], castaways };
    case 'satOut':
      return { text: ['Sat out'], castaways };
    case 'criedOnCamera':
      return { text: ['Cried on camera'], castaways };
    case 'hadIconicMoment':
      return { text: [outcome.details], castaways };
    case 'foundAdvantage':
      return { text: ['Found ', toAdvantagePart(outcome.advantageName)], castaways };
    case 'advantageExpired':
      return { text: [toAdvantagePart(outcome.advantageName), ' expired'], castaways };
    case 'gaveAdvantage':
      return { text: toAdvantageText(context, outcome, 'Gave', 'to'), castaways };
    case 'receivedAdvantage':
      return { text: toAdvantageText(context, outcome, 'Received', 'from'), castaways };
    case 'stoleAdvantage':
      return { text: toAdvantageText(context, outcome, 'Stole', 'from'), castaways };
    case 'advantageStolen':
      return { text: toAdvantageText(context, outcome, 'Had', 'stolen by'), castaways };
    case 'successfulAdvantage':
      return { text: toAdvantageText(context, outcome, 'Successfully played', 'on'), castaways };
    case 'neutralAdvantage':
      return { text: toAdvantageText(context, outcome, 'Played', 'on'), castaways };
    case 'wastedAdvantage':
      return { text: toAdvantageText(context, outcome, 'Wasted', 'on'), castaways };
    case 'castUncountedVotes':
      return {
        text: [`Round ${outcome.roundNumber}: `, ...toVotesText(context, castaways.length, outcome.targetId)],
        castaways,
      };
    case 'votedCorrectly':
    case 'votedIncorrectly':
      return { text: toVotesText(context, castaways.length, outcome.targetId), castaways };
    case 'votedOut':
      return { text: ['Voted out'], castaways };
    case 'wentHomeOnRocks':
      return { text: ['Went home on rocks'], castaways };
    case 'joinedJury':
      return { text: ['Joined the jury'], castaways };
  }
}

function toVotesText(context: PresenterContext, count: number, targetId: number): TextPart[] {
  return [`${count === 1 ? '1 vote' : `${count} votes`} for `, toCastawayPart(context, targetId)];
}

/** Such as "Gave ◆ Idol to Kai". Stops after the advantage when there's no other castaway. */
function toAdvantageText(
  context: PresenterContext,
  { advantageName, otherCastawayId }: { advantageName: string, otherCastawayId: number | null },
  verb: string,
  preposition: string,
): TextPart[] {
  const text: TextPart[] = [`${verb} `, toAdvantagePart(advantageName)];
  if (otherCastawayId !== null) {
    text.push(` ${preposition} `, toCastawayPart(context, otherCastawayId));
  }
  return text;
}

function toAdvantagePart(name: string): TextPart {
  return { type: 'advantage', name };
}

function toCastawayPart(context: PresenterContext, id: number): TextPart {
  return { type: 'castaway', castaway: toCastawayRef(context, id) };
}

function toCastawayRef(context: PresenterContext, id: number): CastawayRef {
  return { id, shortName: context.castawayIdToName.get(id)!, eliminated: !context.state.isActive(id) };
}

function toTeamWinText(context: PresenterContext, tribeId: number | null, prize: string): TextPart[] {
  return tribeId === null ? [`Won team ${prize}`] : [toTribePart(context, tribeId), ` won ${prize}`];
}

function toTribePart(context: PresenterContext, tribeId: number): TextPart {
  return { type: 'tribe', tribe: context.tribeIdToTribe.get(tribeId)! };
}
