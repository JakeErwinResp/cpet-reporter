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

export type AveragingMode = "none" | "10s" | "20s" | "30s" | "breath";

export interface AveragingSettings {
  mode: AveragingMode;
  breathWindow: 7 | 9 | 11;
}

export interface SlopeResult {
  id: string;
  label: string;
  xParam: string;
  yParam: string;
  x1: number;
  x2: number;
  slope: number;
  intercept: number;
}

export type ThresholdId = "vt1" | "vt2";

export interface ThresholdResult {
  id: ThresholdId;
  label: string;
  breakpointX: number;
  breakpointY: number;
  firstSlopeId: string;
  secondSlopeId: string;
}

export interface AnalysisState {
  slopes: SlopeResult[];
  thresholds: Partial<Record<ThresholdId, ThresholdResult>>;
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
  stageColumn: string | null;
  stageMapping: StageMapping;
  averaging: AveragingSettings;
  rows: CpetRow[];
  analysis: AnalysisState;
  report: ReportState;
}
