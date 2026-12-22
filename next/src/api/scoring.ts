export interface ScoringRule {
  name: string;
  description: string;
  points: number;
}

export interface ScoringCategory {
  name: string;
  rules: ScoringRule[];
}

// In the order they are shown
const MOCK_SCORING: ScoringCategory[] = [
  {
    name: 'Challenges',
    rules: [
      { name: 'Won individual immunity', points: 4, description: 'Won an individual immunity challenge at the post-merge stage.' },
      { name: 'Won individual reward', points: 3, description: 'Won an individual reward challenge. If the same challenge also decided immunity, only immunity points are awarded.' },
      { name: 'Won team immunity', points: 2, description: 'Tribe or paired group finished first in an immunity challenge.' },
      { name: 'Won team immunity (2nd place)', points: 1, description: 'Tribe avoided Tribal Council by placing second in a three-tribe immunity challenge.' },
      { name: 'Won team reward', points: 1, description: 'Tribe or paired group finished first in a standalone reward challenge.' },
      { name: 'Brought on reward', points: 1, description: 'Chosen by the reward challenge winner to join them on the reward.' },
      { name: 'Won team reward (2nd place)', points: 0.5, description: 'Tribe placed second in a three-tribe reward challenge.' },
    ],
  },
  {
    name: 'Voting',
    rules: [
      { name: 'Received a jury vote', points: 2, description: 'Awarded for each vote cast for the castaway at Final Tribal Council.' },
      { name: 'Voted correctly', points: 1, description: 'Voted for the castaway who was eliminated at that Tribal Council.' },
      { name: 'Voted incorrectly', points: -1, description: 'Cast a vote for someone other than the eliminated castaway.' },
    ],
  },
  {
    name: 'Idols and advantages',
    rules: [
      { name: 'Found advantage', points: 2, description: 'Found or earned a hidden immunity idol or game advantage.' },
      { name: 'Played advantage successfully', points: 2, description: 'Played an idol or advantage that changed who went home, or protected someone who would otherwise have gone home. Shot in the Dark doesn’t count.' },
      { name: 'Received advantage', points: 1, description: 'Given an idol or advantage by another castaway.' },
      { name: 'Had advantage played for them', points: 1, description: 'Another castaway played an idol or advantage on them that helped them. Scores whether or not it changed who went home.' },
      { name: 'Wasted advantage', points: -1, description: 'Chose to play an idol or advantage that did nothing they couldn’t have done without it, such as an idol on someone nobody voted for. Shot in the Dark doesn’t count.' },
    ],
  },
  {
    name: 'Moments',
    rules: [
      { name: 'Had an iconic moment', points: 1, description: 'Standout quote, bluff, or camp moment from the episode.' },
      { name: 'Cried on camera', points: -1, description: 'Shown crying in a confessional, at camp, or during Tribal Council.' },
    ],
  },
  {
    name: 'Eliminations',
    rules: [
      { name: 'Medically evacuated', points: -1, description: 'Removed from the game by the medical team.' },
      { name: 'Quit', points: -2, description: 'Voluntarily left the game outside of a Tribal Council vote.' },
    ],
  },
];

// Mocked until there's a backend to call, like fetchHome
export async function fetchScoring(): Promise<ScoringCategory[]> {
  return MOCK_SCORING;
}
