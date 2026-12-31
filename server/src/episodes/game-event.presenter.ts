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
    case 'advantage':
      return 'Advantage';
  }
}

/** Leaves out points when there are no `scoringRules`. */
export function toOutcomeDisplays(
  context: PresenterContext, outcomes: Outcome[], scoringRules?: ScoringRules,
): OutcomeDisplay[] {
  return outcomes.map(o => ({ ...toOutcomeDisplay(context, o), points: scoringRules?.pointsFor(o.outcomeType) }));
}

function toOutcomeDisplay(context: PresenterContext, outcome: Outcome): OutcomeDisplay {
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
  }
}

/** Such as "Gave ◆ Idol to Kai". */
function toAdvantageText(
  context: PresenterContext,
  { advantageName, otherCastawayId }: { advantageName: string, otherCastawayId: number },
  verb: string,
  preposition: string,
): TextPart[] {
  return [
    `${verb} `,
    toAdvantagePart(advantageName),
    ` ${preposition} `,
    { type: 'castaway', castaway: toCastawayRef(context, otherCastawayId) },
  ];
}

function toAdvantagePart(name: string): TextPart {
  return { type: 'advantage', name };
}

function toCastawayRef(context: PresenterContext, id: number): CastawayRef {
  // Nobody is eliminated yet, because there are no events that eliminate castaways
  return { id, shortName: context.castawayIdToName.get(id)!, eliminated: false };
}

function toTribePart(context: PresenterContext, tribeId: number): TextPart {
  return { type: 'tribe', tribe: context.tribeIdToTribe.get(tribeId)! };
}
