
export interface GameItem {
  id: string;
  char: string;
  pinyin: string;
  isCorrect: boolean;
  
  // Physics properties
  x: number; // px
  y: number; // px
  vx: number; 
  vy: number;
  radius: number; // px
  wobbleOffset: number;
}

export interface Apple {
  id: string;
  x: number; // % relative to tree container
  y: number; // % relative to tree container
}

export enum GameState {
  SETUP = 'SETUP',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  WON = 'WON',
  TIMEOUT = 'TIMEOUT'
}

export interface GameSettings {
  words: string[];
  timeLimit: number; // seconds
  targetScore: number;
}
