import type { CastawayRef } from 'shared/castaway';
import type { OutcomeDisplay, TextPart } from 'shared/episode';
import type { GameEventPayload } from 'shared/game-event';
import type { Tribe } from 'shared/tribe';
import { type CastawayName, getShortNames } from '../castaways/castaway-short-names.js';
import type { Outcome } from '../domain/outcome.js';
import type { ScoringRules } from '../domain/scoring-rules.js';

export class PresenterContext {

  readonly castawayIdToName: Map<number, string>;
  readonly tribeIdToTribe: Map<number, Tribe>;

  constructor(castaways: CastawayName[], tribes: Tribe[]) {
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
  }
}

/** Leaves out points when there are no `scoringRules`. */
export function toOutcomeDisplays(
  context: PresenterContext, outcomes: Outcome[], scoringRules?: ScoringRules,
): OutcomeDisplay[] {
  return outcomes.map(o => ({ ...toOutcomeDisplay(context, o), points: scoringRules?.pointsFor(o.outcomeType) }));
}

function toOutcomeDisplay(context: PresenterContext, outcome: Outcome): OutcomeDisplay {
  // Nobody is eliminated yet, because there are no events that eliminate castaways
  const castaways: CastawayRef[] = outcome.castawayIds.map(id => ({
    id, shortName: context.castawayIdToName.get(id)!, eliminated: false,
  }));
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
      return { text: ['Won team immunity'], castaways };
    case 'wonTeamImmunitySecond':
      return { text: ['Won team immunity (2nd place)'], castaways };
    case 'wonTeamReward':
      return { text: ['Won team reward'], castaways };
    case 'wonTeamRewardSecond':
      return { text: ['Won team reward (2nd place)'], castaways };
    case 'broughtOnReward':
      return { text: ['Brought on reward'], castaways };
    case 'satOut':
      return { text: ['Sat out'], castaways };
    case 'criedOnCamera':
      return { text: ['Cried on camera'], castaways };
    case 'hadIconicMoment':
      return { text: [outcome.details], castaways };
  }
}

function toTribePart(context: PresenterContext, tribeId: number): TextPart {
  return { type: 'tribe', tribe: context.tribeIdToTribe.get(tribeId)! };
}
