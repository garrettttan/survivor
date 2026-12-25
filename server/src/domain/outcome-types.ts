// Categories and outcomes are in the order the scoring sheet shows them
export const SCORING_CATEGORIES = [
  {
    name: 'Challenges',
    outcomes: [
      {
        outcomeType: 'wonIndividualImmunity',
        name: 'Won individual immunity',
        description: 'Won an individual immunity challenge.',
      },
      {
        outcomeType: 'wonIndividualReward',
        name: 'Won individual reward',
        description: 'Won an individual reward challenge. If the same challenge also decided immunity, only immunity points are awarded.',
      },
      {
        outcomeType: 'wonTeamImmunity',
        name: 'Won team immunity',
        description: 'Their tribe or team won an immunity challenge. Castaways who sat out earn nothing.',
      },
      {
        outcomeType: 'wonTeamImmunitySecond',
        name: 'Won team immunity (2nd place)',
        description: 'Their tribe or team placed 2nd in an immunity challenge with three or more tribes or teams. Castaways who sat out earn nothing.',
      },
      {
        outcomeType: 'wonTeamReward',
        name: 'Won team reward',
        description: 'Their tribe or team won a reward challenge. Castaways who sat out earn nothing. If the same challenge also decided immunity, only immunity points are awarded.',
      },
      {
        outcomeType: 'wonTeamRewardSecond',
        name: 'Won team reward (2nd place)',
        description: 'Their tribe or team placed 2nd in a reward challenge with three or more tribes or teams. Castaways who sat out earn nothing. If the same challenge also decided immunity, only immunity points are awarded.',
      },
      {
        outcomeType: 'broughtOnReward',
        name: 'Brought on reward',
        description: 'Chosen by the winner of an individual reward challenge to join them on the reward. Scores even if the same challenge also decided immunity.',
      },
      {
        outcomeType: 'satOut',
        name: 'Sat out of challenge',
        description: 'Did not compete in an immunity or reward challenge.',
      },
    ],
  },
  {
    name: 'Idols and advantages',
    outcomes: [
      {
        outcomeType: 'foundAdvantage',
        name: 'Found advantage',
        description: 'Found or earned a hidden immunity idol or game advantage.',
      },
      {
        outcomeType: 'receivedAdvantage',
        name: 'Received advantage',
        description: 'Given an idol or advantage by another castaway.',
      },
      {
        outcomeType: 'stoleAdvantage',
        name: 'Stole advantage',
        description: "Took an idol or advantage from another castaway who didn't choose to give it up.",
      },
      {
        outcomeType: 'gaveAdvantage',
        name: 'Gave away advantage',
        description: 'Gave an idol or advantage to another castaway.',
      },
      {
        outcomeType: 'advantageStolen',
        name: 'Had advantage stolen',
        description: 'Another castaway took an idol or advantage from them without their choosing to give it up.',
      },
      {
        outcomeType: 'advantageExpired',
        name: 'Advantage expired',
        description: 'Still in the game when an idol or advantage they held could no longer be played.',
      },
      {
        outcomeType: 'leftWithAdvantage',
        name: 'Left with unplayed advantage',
        description: 'Left the game still holding an idol or advantage.',
      },
      {
        outcomeType: 'playedAdvantageSuccessfully',
        name: 'Played advantage successfully',
        description: 'Played an idol or advantage that changed who went home, including saving someone who would have gone. Shot in the Dark doesn’t count.',
      },
      {
        outcomeType: 'wastedAdvantage',
        name: 'Wasted advantage',
        description: 'Chose to play an idol or advantage that did nothing they couldn’t have done without it, such as an idol on someone nobody voted for. Shot in the Dark doesn’t count.',
      },
      {
        outcomeType: 'forcedAdvantage',
        name: 'Forced to play advantage',
        description: 'Had to play an idol or advantage because it was expiring or its rules required it, and it didn’t change who went home.',
      },
      {
        outcomeType: 'helpedByAdvantage',
        name: 'Helped by an advantage',
        description: 'Another castaway played an idol or advantage on them that helped them, whether or not it changed who went home.',
      },
      {
        outcomeType: 'hurtByAdvantage',
        name: 'Hurt by an advantage',
        description: 'Another castaway played an idol or advantage on them that hurt them, such as taking their vote or sending them out of Tribal Council.',
      },
    ],
  },
  {
    name: 'Tribal Council',
    outcomes: [
      {
        outcomeType: 'votedCorrectly',
        name: 'Voted correctly',
        description: "Voted for the castaway who went home. If there's a revote, only the final round counts. No points if they had no vote, played Shot in the Dark, or the vote went to rocks.",
      },
      {
        outcomeType: 'votedIncorrectly',
        name: 'Voted incorrectly',
        description: "Voted for a castaway who didn't go home, even if the vote was nullified. If there's a revote, only the final round counts. No penalty if they had no vote, played Shot in the Dark, or the vote went to rocks.",
      },
      {
        outcomeType: 'lostVote',
        name: 'Lost their vote',
        description: "Lost their vote at Tribal Council, such as on a journey or as the cost of an advantage. Doesn't count if another castaway's advantage took it or they gave it up for Shot in the Dark.",
      },
      {
        outcomeType: 'receivedVote',
        name: 'Received a vote',
        description: "A vote was cast for them at Tribal Council, and it counted. If there's a revote, only the final round counts; if it goes to rocks, no votes do.",
      },
      {
        outcomeType: 'receivedNullifiedVote',
        name: 'Received a nullified vote',
        description: "A vote was cast for them at Tribal Council, but it didn't count because they were safe (an idol, Shot in the Dark, immunity or the coin flip). If there's a revote, only the final round counts; if it goes to rocks, no votes do.",
      },
      {
        outcomeType: 'shotInTheDarkSafe',
        name: 'Played Shot in the Dark (safe)',
        description: "Gave up their vote at Tribal Council to play Shot in the Dark, and it saved them: votes against them didn't count.",
      },
      {
        outcomeType: 'shotInTheDarkNotSafe',
        name: 'Played Shot in the Dark (not safe)',
        description: "Gave up their vote at Tribal Council to play Shot in the Dark, and it didn't save them.",
      },
      {
        outcomeType: 'wonCoinFlip',
        name: 'Won the coin flip',
        description: "Called the coin flip at Tribal Council correctly: safe at that Tribal, and won an idol. The idol doesn't also count as Found advantage.",
      },
      {
        outcomeType: 'wonFireMaking',
        name: 'Won fire-making',
        description: 'Won the fire-making challenge at the final four and advanced to Final Tribal Council.',
      },
    ],
  },
  {
    name: 'Eliminations',
    outcomes: [
      {
        outcomeType: 'votedOut',
        name: 'Voted out',
        description: 'Voted out at Tribal Council.',
      },
      {
        outcomeType: 'wentHomeOnRocks',
        name: 'Went home on rocks',
        description: 'Eliminated in a rock draw after a deadlocked revote.',
      },
      {
        outcomeType: 'lostFireMaking',
        name: 'Lost fire-making',
        description: 'Eliminated after losing the fire-making challenge at the final four.',
      },
      {
        outcomeType: 'lostCoinFlip',
        name: 'Lost the coin flip',
        description: 'Eliminated after calling the coin flip at Tribal Council wrong.',
      },
      {
        outcomeType: 'medicallyEvacuated',
        name: 'Medically evacuated',
        description: 'Left the game for medical reasons.',
      },
      {
        outcomeType: 'quit',
        name: 'Quit',
        description: 'Chose to leave the game.',
      },
      {
        outcomeType: 'removedFromGame',
        name: 'Removed from the game',
        description: 'Removed from the game by production.',
      },
    ],
  },
  {
    name: 'Final Tribal Council',
    outcomes: [
      {
        outcomeType: 'joinedJury',
        name: 'Joined the jury',
        description: 'Became a member of the jury after leaving the game.',
      },
      {
        outcomeType: 'receivedJuryVote',
        name: 'Received a jury vote',
        description: 'Received a jury vote at Final Tribal Council. Scores per vote.',
      },
      {
        outcomeType: 'becameSoleSurvivor',
        name: 'Became Sole Survivor',
        description: 'Won the jury vote at Final Tribal Council.',
      },
    ],
  },
  {
    name: 'Moments',
    outcomes: [
      {
        outcomeType: 'criedOnCamera',
        name: 'Cried on camera',
        description: 'Cried on camera. Maximum of one per episode per castaway.',
      },
      {
        outcomeType: 'hadIconicMoment',
        name: 'Had an iconic moment',
        description: "Had a memorable moment (subject to site admin's discretion).",
      },
      {
        outcomeType: 'wentOnJourney',
        name: 'Went on a journey',
        description: 'Left their tribe to go on a journey.',
      },
      {
        outcomeType: 'madeMerge',
        name: 'Made the merge',
        description: 'Joined the merged tribe.',
      },
    ],
  },
  {
    name: 'Legacy',
    outcomes: [
      {
        outcomeType: 'episodePoints',
        name: 'Episode points',
        description: 'Total points for the episode',
      },
    ],
  },
] as const;

export type ScoredOutcomeType = (typeof SCORING_CATEGORIES)[number]['outcomes'][number]['outcomeType'];
