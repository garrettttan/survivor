export interface ScoringRule {
  name: string;
  description: string;
  points: number;
}

export interface ScoringCategory {
  name: string;
  rules: ScoringRule[];
}
