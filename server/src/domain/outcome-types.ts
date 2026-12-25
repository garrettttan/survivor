

export const SCORED_OUTCOMES = {
  // Challenges
  wonIndividualImmunity: {
    category: 'Challenges',
    name: 'Won individual immunity',
    description: 'Won an individual immunity challenge.',
  },
  wonIndividualReward: {
    category: 'Challenges',
    name: 'Won individual reward',
    description: 'Won an individual reward challenge. If the same challenge also decided immunity, only immunity points are awarded.',
  },
  wonTeamImmunity: {
    category: 'Challenges',
    name: 'Won team immunity',
    description: 'Their tribe or team won an immunity challenge. Castaways who sat out earn nothing.',
  },
  wonTeamImmunitySecond: {
    category: 'Challenges',
    name: 'Won team immunity (2nd place)',
    description: 'Their tribe or team placed 2nd in an immunity challenge with three or more tribes or teams. Castaways who sat out earn nothing.',
  },
  wonTeamReward: {
    category: 'Challenges',
    name: 'Won team reward',
    description: 'Their tribe or team won a reward challenge. Castaways who sat out earn nothing. If the same challenge also decided immunity, only immunity points are awarded.',
  },
  wonTeamRewardSecond: {
    category: 'Challenges',
    name: 'Won team reward (2nd place)',
    description: 'Their tribe or team placed 2nd in a reward challenge with three or more tribes or teams. Castaways who sat out earn nothing. If the same challenge also decided immunity, only immunity points are awarded.',
  },
  broughtOnReward: {
    category: 'Challenges',
    name: 'Brought on reward',
    description: 'Chosen by the winner of an individual reward challenge to join them on the reward. Scores even if the same challenge also decided immunity.',
  },
  satOut: {
    category: 'Challenges',
    name: 'Sat out of challenge',
    description: 'Did not compete in an immunity or reward challenge.',
  },

  // Idols and advantages
  foundAdvantage: {
    category: 'Idols and advantages',
    name: 'Found advantage',
    description: 'Found or earned a hidden immunity idol or game advantage.',
  },
  receivedAdvantage: {
    category: 'Idols and advantages',
    name: 'Received advantage',
    description: 'Given an idol or advantage by another castaway.',
  },
  stoleAdvantage: {
    category: 'Idols and advantages',
    name: 'Stole advantage',
    description: "Took an idol or advantage from another castaway who didn't choose to give it up.",
  },
  gaveAdvantage: {
    category: 'Idols and advantages',
    name: 'Gave away advantage',
    description: 'Gave an idol or advantage to another castaway.',
  },
  advantageStolen: {
    category: 'Idols and advantages',
    name: 'Had advantage stolen',
    description: 'Another castaway took an idol or advantage from them without their choosing to give it up.',
  },
  advantageExpired: {
    category: 'Idols and advantages',
    name: 'Advantage expired',
    description: 'Still in the game when an idol or advantage they held could no longer be played.',
  },
  leftWithAdvantage: {
    category: 'Idols and advantages',
    name: 'Left with unplayed advantage',
    description: 'Left the game still holding an idol or advantage.',
  },
  playedAdvantageSuccessfully: {
    category: 'Idols and advantages',
    name: 'Played advantage successfully',
    description: 'Played an idol or advantage that changed who went home, including saving someone who would have gone. Shot in the Dark doesn’t count.',
  },
  wastedAdvantage: {
    category: 'Idols and advantages',
    name: 'Wasted advantage',
    description: 'Chose to play an idol or advantage that did nothing they couldn’t have done without it, such as an idol on someone nobody voted for. Shot in the Dark doesn’t count.',
  },
  forcedAdvantage: {
    category: 'Idols and advantages',
    name: 'Forced to play advantage',
    description: 'Had to play an idol or advantage because it was expiring or its rules required it, and it didn’t change who went home.',
  },
  helpedByAdvantage: {
    category: 'Idols and advantages',
    name: 'Helped by an advantage',
    description: 'Another castaway played an idol or advantage on them that helped them, whether or not it changed who went home.',
  },
  hurtByAdvantage: {
    category: 'Idols and advantages',
    name: 'Hurt by an advantage',
    description: 'Another castaway played an idol or advantage on them that hurt them, such as taking their vote or sending them out of Tribal Council.',
  },

  // Tribal Council
  votedCorrectly: {
    category: 'Tribal Council',
    name: 'Voted correctly',
    description: "Voted for the castaway who went home. If there's a revote, only the final round counts. No points if they had no vote, played Shot in the Dark, or the vote went to rocks.",
  },
  votedIncorrectly: {
    category: 'Tribal Council',
    name: 'Voted incorrectly',
    description: "Voted for a castaway who didn't go home, even if the vote was nullified. If there's a revote, only the final round counts. No penalty if they had no vote, played Shot in the Dark, or the vote went to rocks.",
  },
  lostVote: {
    category: 'Tribal Council',
    name: 'Lost their vote',
    description: "Lost their vote at Tribal Council, such as on a journey or as the cost of an advantage. Doesn't count if another castaway's advantage took it or they gave it up for Shot in the Dark.",
  },
  receivedVote: {
    category: 'Tribal Council',
    name: 'Received a vote',
    description: "A vote was cast for them at Tribal Council, and it counted. If there's a revote, only the final round counts; if it goes to rocks, no votes do.",
  },
  receivedNullifiedVote: {
    category: 'Tribal Council',
    name: 'Received a nullified vote',
    description: "A vote was cast for them at Tribal Council, but it didn't count because they were safe (an idol, Shot in the Dark, immunity or the coin flip). If there's a revote, only the final round counts; if it goes to rocks, no votes do.",
  },
  shotInTheDarkSafe: {
    category: 'Tribal Council',
    name: 'Played Shot in the Dark (safe)',
    description: "Gave up their vote at Tribal Council to play Shot in the Dark, and it saved them: votes against them didn't count.",
  },
  shotInTheDarkNotSafe: {
    category: 'Tribal Council',
    name: 'Played Shot in the Dark (not safe)',
    description: "Gave up their vote at Tribal Council to play Shot in the Dark, and it didn't save them.",
  },
  wonCoinFlip: {
    category: 'Tribal Council',
    name: 'Won the coin flip',
    description: "Called the coin flip at Tribal Council correctly: safe at that Tribal, and won an idol. The idol doesn't also count as Found advantage.",
  },
  wonFireMaking: {
    category: 'Tribal Council',
    name: 'Won fire-making',
    description: 'Won the fire-making challenge at the final four and advanced to Final Tribal Council.',
  },

  // Eliminations
  votedOut: {
    category: 'Eliminations',
    name: 'Voted out',
    description: 'Voted out at Tribal Council.',
  },
  wentHomeOnRocks: {
    category: 'Eliminations',
    name: 'Went home on rocks',
    description: 'Eliminated in a rock draw after a deadlocked revote.',
  },
  lostFireMaking: {
    category: 'Eliminations',
    name: 'Lost fire-making',
    description: 'Eliminated after losing the fire-making challenge at the final four.',
  },
  lostCoinFlip: {
    category: 'Eliminations',
    name: 'Lost the coin flip',
    description: 'Eliminated after calling the coin flip at Tribal Council wrong.',
  },
  medicallyEvacuated: {
    category: 'Eliminations',
    name: 'Medically evacuated',
    description: 'Left the game for medical reasons.',
  },
  quit: {
    category: 'Eliminations',
    name: 'Quit',
    description: 'Chose to leave the game.',
  },
  removedFromGame: {
    category: 'Eliminations',
    name: 'Removed from the game',
    description: 'Removed from the game by production.',
  },

  // Final Tribal Council
  joinedJury: {
    category: 'Final Tribal Council',
    name: 'Joined the jury',
    description: 'Became a member of the jury after leaving the game.',
  },
  receivedJuryVote: {
    category: 'Final Tribal Council',
    name: 'Received a jury vote',
    description: 'Received a jury vote at Final Tribal Council. Scores per vote.',
  },
  becameSoleSurvivor: {
    category: 'Final Tribal Council',
    name: 'Became Sole Survivor',
    description: 'Won the jury vote at Final Tribal Council.',
  },

  // Moments
  criedOnCamera: {
    category: 'Moments',
    name: 'Cried on camera',
    description: 'Cried on camera. Maximum of one per episode per castaway.',
  },
  hadIconicMoment: {
    category: 'Moments',
    name: 'Had an iconic moment',
    description: "Had a memorable moment (subject to site admin's discretion).",
  },
  wentOnJourney: {
    category: 'Moments',
    name: 'Went on a journey',
    description: 'Left their tribe to go on a journey.',
  },
  madeMerge: {
    category: 'Moments',
    name: 'Made the merge',
    description: 'Joined the merged tribe.',
  },

  // Legacy
  episodePoints: {
    category: 'Legacy',
    name: 'Episode points',
    description: 'Total points for the episode',
  },
} as const;

export type ScoredOutcomeType = keyof typeof SCORED_OUTCOMES;