
export type Player = 'black' | 'white';

export interface Position {
  r: number;
  c: number;
}

export type BoardState = (Player | null)[][];

export enum GameMode {
  PvP = 'PVP',
  PvE = 'PVE'
}

export enum Difficulty {
  Easy = 'EASY',
  Medium = 'MEDIUM',
  Hard = 'HARD'
}

export interface GameResult {
  winner: Player | 'draw' | null;
  line: Position[] | null;
}

export interface AICommentary {
  analysis: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'danger';
}
