export const STAGES = [
  { id: 1, key: "rest", label: "Rest" },
  { id: 2, key: "warmup", label: "Warmup" },
  { id: 3, key: "load", label: "Load" },
  { id: 4, key: "recovery", label: "Recovery" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];

export const REQUIRED_STAGE_ID: StageId = 3;

export const CANONICAL_COLUMNS = [
  "time",
  "vo2",
  "vco2",
  "ve",
  "hr",
  "load",
  "ve_vo2",
  "ve_vco2",
  "peto2",
  "petco2",
] as const;

export type CanonicalColumn = (typeof CANONICAL_COLUMNS)[number];
