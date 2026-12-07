export type Language = 'en' | 'fa';
export type ThemeMode = 'light' | 'dark' | 'pastel' | 'system';
export type UnitSystem = 'metric' | 'imperial';
export type GrinderModel = 'c40' | 'c40-redclix';

export interface GrinderSpec {
  id: GrinderModel;
  name: string;
  shortName: string;
  micronsPerClick: number;
  clickMultiplier: number;
  maxClicks: number;
}

export type BrewMethodId =
  | 'v60'
  | 'origami'
  | 'chemex'
  | 'pulsar'
  | 'espresso'
  | 'aeropress'
  | 'clever'
  | 'kalita'
  | 'french-press';

export type GrindLevelId =
  | 'extra-fine'
  | 'fine'
  | 'medium-fine'
  | 'medium'
  | 'medium-coarse'
  | 'coarse';

export type ExtractionBalance = 'under' | 'balanced' | 'over';

export type BeanProcess = 'washed' | 'natural' | 'honey' | 'anaerobic';

export type BeanRoast = 'light' | 'medium' | 'dark';

export interface CoffeeBean {
  id: string;
  name: string;
  roaster: string;
  origin: string;
  process: BeanProcess;
  roast: BeanRoast;
  roastDate?: string; // ISO YYYY-MM-DD
  tastingNotes: string;
  archived?: boolean;
}

export interface GrindLevelSpec {
  id: GrindLevelId;
  label: string;
  shortLabel: string;
  microns: string;
  defaultClicks: number;
  clickRange: [number, number];
}

export interface RecipeStepTemplate {
  id: string;
  title: string;
  durationSec: number;
  /** Fraction of total water poured in this step (0 for steep/drawdown/press steps) */
  waterFraction: number;
  /** True if step represents placing ice in server before brewing */
  isIceStep?: boolean;
  /** Short, actionable barista instruction */
  instruction: string;
  /** Optional technique cue (e.g., "Gentle swirl", "9 bar steady") */
  cue?: string;
}

export interface CalculatedBrewStep extends RecipeStepTemplate {
  stepNumber: number;
  pourGrams: number;
  cumulativeGrams: number;
  startSec: number;
  endSec: number;
}

export interface BrewRecipe {
  id: string;
  methodId: BrewMethodId;
  name: string;
  summary: string;
  defaultDose: number;
  minDose: number;
  maxDose: number;
  doseStep: number;
  dosePresets: number[];
  ratio: number; // e.g., 16 for 1:16, 2 for 1:2
  waterTempC: number;
  recommendedGrind: GrindLevelId;
  yieldLabel: 'Water' | 'Yield';
  steps: RecipeStepTemplate[];
}

export interface BrewMethod {
  id: BrewMethodId;
  name: string;
  shortName: string;
  category: string;
}

export interface BrewConfig {
  methodId: BrewMethodId;
  recipeId: string;
  beanId: string;
  grindLevel: GrindLevelId;
  grinderClicks: number;
  doseGrams: number;
  ratio: number;
  waterTempC: number;
  targetTimeSec: number;
}

export interface DialInSnapshot {
  recipeId: string;
  grindLevel: GrindLevelId;
  grinderClicks: number;
  grinderModel?: GrinderModel;
  doseGrams: number;
  ratio: number;
  waterTempC: number;
  targetTimeSec: number;
}

export interface BrewLogEntry {
  id: string;
  createdAt: string; // ISO timestamp
  methodId: BrewMethodId;
  methodName: string;
  recipeId: string;
  recipeName: string;
  beanId?: string;
  coffeeName: string;
  doseGrams: number;
  yieldGrams: number;
  ratio: number;
  waterTempC: number;
  grindLevel: GrindLevelId;
  grinderClicks: number;
  grinderModel?: GrinderModel;
  actualTimeSec: number;
  targetTimeSec: number;
  balance: ExtractionBalance;
  rating: number; // 1 to 5
  notes: string;
}
