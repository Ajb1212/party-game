export type GameTag = "party" | "game-night" | "date";

export type Game = {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  playersLabel: string;
  playTimeLabel: string;
  starred: boolean;
  tag: GameTag;
  imageUrl: string;
  youtubeUrl: string;
  detailsBgClass: string;
  detailsFgClass: string;
  detailsBorderClass: string;
  steps: string[];
};

export type Player = { id: string; name: string };

export type CategoryKey =
  | "ai"
  | "places"
  | "jobs"
  | "animals"
  | "objects"
  | "food"
  | "countries"
  | "bodyParts"
  | "sports"
  | "movies";

export type GameSettings = {
  selectedCategories: CategoryKey[];
  imposters: number;
  randomImposters: boolean;
  lengthMin: number;
  advanced: {
    hint: boolean;
    altImposterWord: boolean;
    assistants: boolean;
  };
};

export type RoundState = {
  word: string;
  imposterIndices: number[];
  currentPlayerIndex: number;
  revealed: boolean;
  allRevealed?: boolean;
};
