export type Sex = "male" | "female";

export interface Demographics {
  age: number | null;
  sex: Sex | null;
  heightCm: number | null;
  weightKg: number | null;
  fev1: number | null;
  fvc: number | null;
  currentSmoker: boolean;
  betaBlockers: boolean;
}

export const EMPTY_DEMOGRAPHICS: Demographics = {
  age: null,
  sex: null,
  heightCm: null,
  weightKg: null,
  fev1: null,
  fvc: null,
  currentSmoker: false,
  betaBlockers: false,
};

export interface CpetRow {
  time: number;
  stage: number | null;
  [key: string]: number | null;
}

export interface FileMeta {
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

export type ColumnMapping = Record<string, string>;

export type StageMapping = Record<string, number>;

export type GasUnit = "auto" | "ml/min" | "L/min";

export type AveragingMode = "none" | "10s" | "20s" | "30s" | "breath";

export interface AveragingSettings {
  mode: AveragingMode;
  breathWindow: 7 | 9 | 11;
}

export interface LineState {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface SlopeState {
  id: string;
  label: string;
  xParam: string;
  yParam: string;
  window: { x1: number; x2: number } | null;
  auto: { slope: number; intercept: number } | null;
  manual: LineState | null;
  dirty: boolean;
}

export type ThresholdId = "vt1" | "vt2";

export interface ThresholdState {
  id: ThresholdId;
  label: string;
  xParam: string;
  yParam: string;
  auto: { line1: LineState; line2: LineState; breakpointX: number } | null;
  manual: { line1: LineState; line2: LineState; breakpointX: number } | null;
  dirty: boolean;
}

export interface AnalysisState {
  slopes: Record<string, SlopeState>;
  thresholds: Partial<Record<ThresholdId, ThresholdState>>;
}

export interface ReportState {
  layout: string | null;
  interpretation: string;
}

export interface SessionState {
  version: 1;
  demographics: Demographics;
  fileMeta: FileMeta | null;
  rawHeaders: string[];
  rawRows: Record<string, unknown>[];
  columnMapping: ColumnMapping;
  gasUnit: GasUnit;
  stageColumn: string | null;
  stageMapping: StageMapping;
  averaging: AveragingSettings;
  rows: CpetRow[];
  analysis: AnalysisState;
  report: ReportState;
}
