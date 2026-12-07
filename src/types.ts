export type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

export type CompetitionMode = 'individual' | 'team';

export type CategoryId =
  | 'peternakan'
  | 'peliharaan'
  | 'serangga'
  | 'buas'
  | 'laut';

export interface PhotoCrop {
  src: string;
  /** 0 = Top-Left, 1 = Top-Right, 2 = Bottom-Left, 3 = Bottom-Right */
  quadrant: 0 | 1 | 2 | 3;
}

export interface CategoryDef {
  id: CategoryId;
  title: string;
  subtitle: string;
  clue: string;
  accentColor: string;
  softBg: string;
  borderColor: string;
  badgeText: string;
  photoCrop: PhotoCrop;
}

export interface AnimalCard {
  id: string;
  name: string;
  categoryId: CategoryId;
  soundText: string;
  hint: string;
  funFact: string;
  photoCrop: PhotoCrop;
  bgTint: string;
}

export interface Student {
  id: number;
  name: string;
  teamId: string;
  score: number;
  stars: number;
  turnsPlayed: number;
  firstTryCount: number;
}

export interface TeamDef {
  id: string;
  name: string;
  color: string;
  softBg: string;
  borderColor: string;
}

export interface PlacedAnimal {
  animal: AnimalCard;
  studentName: string;
  pointsEarned: number;
}
