import { CANONICAL_COLUMNS } from "@/lib/cpet-constants";
import { CALC_OPTIONS } from "@/lib/column-mapping";
import type {
  AveragingSettings,
  ColumnMapping,
  CpetRow,
  GasUnit,
  StageMapping,
} from "@/types/cpet";

/** Parse a raw cell into a number; understands mm:ss / h:mm:ss time strings. */
export function toNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed === "") return null;
  if (trimmed.includes(":")) {
    const parts = trimmed.split(":").map((p) => Number(p));
    if (parts.some((p) => !Number.isFinite(p))) return null;
    return parts.reduce((acc, p) => acc * 60 + p, 0);
  }
  const n = Number(trimmed.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/**
 * Heuristic gas-unit detection: peak VO2/VCO2 in ml/min is always well above
 * 10 (rest ~250-350 ml/min), while in L/min it is always below ~10.
 * Returns "L/min" when the largest mapped gas value is below 10.
 */
export function detectGasUnit(
  rawRows: Record<string, unknown>[],
  columnMapping: ColumnMapping,
): "ml/min" | "L/min" {
  const gasKeys = (["vo2", "vco2"] as const).filter((k) => columnMapping[k]);
  let max = 0;
  for (const raw of rawRows) {
    for (const key of gasKeys) {
      const v = toNumber(raw[columnMapping[key]]);
      if (v !== null && v > max) max = v;
    }
  }
  if (gasKeys.length === 0 || max === 0) return "ml/min";
  return max < 10 ? "L/min" : "ml/min";
}

export function resolveGasUnit(
  gasUnit: GasUnit,
  rawRows: Record<string, unknown>[],
  columnMapping: ColumnMapping,
): "ml/min" | "L/min" {
  return gasUnit === "auto" ? detectGasUnit(rawRows, columnMapping) : gasUnit;
}

/** VE is stored in L/min; if raw values look like ml/min (max > 500), scale down. */
function veScale(rawRows: Record<string, unknown>[], columnMapping: ColumnMapping): number {
  const source = columnMapping.ve;
  if (!source) return 1;
  let max = 0;
  for (const raw of rawRows) {
    const v = toNumber(raw[source]);
    if (v !== null && v > max) max = v;
  }
  return max > 500 ? 0.001 : 1;
}

/** Map raw rows onto canonical columns using the column mapping. */
export function normalizeRows(
  rawRows: Record<string, unknown>[],
  columnMapping: ColumnMapping,
  gasUnit: GasUnit = "auto",
): CpetRow[] {
  const unit = resolveGasUnit(gasUnit, rawRows, columnMapping);
  const gasScale = unit === "L/min" ? 1000 : 1; // canonical: ml/min
  const veDiv = veScale(rawRows, columnMapping); // canonical: L/min
  return rawRows.map((raw) => {
    const row: CpetRow = { time: 0, stage: null };
    for (const canonical of CANONICAL_COLUMNS) {
      const source = columnMapping[canonical];
      if (!source || source.startsWith("calc:")) continue;
      let value = toNumber(raw[source]);
      if (value === null) continue;
      if (canonical === "vo2" || canonical === "vco2") value *= gasScale;
      else if (canonical === "ve") value *= veDiv;
      if (canonical === "time") row.time = value;
      else row[canonical] = value;
    }
    // calculated columns
    for (const canonical of CANONICAL_COLUMNS) {
      const source = columnMapping[canonical];
      if (!source?.startsWith("calc:")) continue;
      const option = CALC_OPTIONS[canonical];
      if (option && source === option.token) {
        const ve = row.ve;
        const vo2 = row.vo2;
        const vco2 = row.vco2;
        if (canonical === "ve_vo2" && ve != null && vo2) row.ve_vo2 = ve / vo2;
        if (canonical === "ve_vco2" && ve != null && vco2) row.ve_vco2 = ve / vco2;
      }
    }
    return row;
  });
}

/** Distinct non-empty stage labels in order of appearance. */
export function detectStageLabels(
  rawRows: Record<string, unknown>[],
  stageColumn: string | null,
): string[] {
  if (!stageColumn) return [];
  const labels: string[] = [];
  for (const raw of rawRows) {
    const v = raw[stageColumn];
    if (typeof v === "string" && v.trim() !== "" && !labels.includes(v.trim())) {
      labels.push(v.trim());
    } else if (typeof v === "number" && Number.isFinite(v)) {
      const s = String(v);
      if (!labels.includes(s)) labels.push(s);
    }
  }
  return labels;
}

/**
 * Forward-fill stage ids from label rows: a label row sets the stage for
 * itself and all following rows until the next label. Rows before the first
 * label keep stage null. If no stage column/labels, every row is Load (3).
 */
export function applyStageMapping(
  rawRows: Record<string, unknown>[],
  stageColumn: string | null,
  stageMapping: StageMapping,
  rows: CpetRow[],
): CpetRow[] {
  if (!stageColumn) {
    return rows.map((r) => ({ ...r, stage: 3 }));
  }
  let current: number | null = null;
  return rows.map((row, i) => {
    const raw = rawRows[i]?.[stageColumn];
    const label =
      typeof raw === "string" && raw.trim() !== "" ? raw.trim() : typeof raw === "number" ? String(raw) : null;
    if (label !== null) {
      current = stageMapping[label] ?? null;
    }
    return { ...row, stage: current };
  });
}

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/** Median ignoring the highest and lowest value (rolling breath averaging). */
const trimmedMedian = (values: number[]): number => {
  if (values.length <= 2) return median(values);
  const sorted = [...values].sort((a, b) => a - b);
  return median(sorted.slice(1, -1));
};

const NUMERIC_KEYS = CANONICAL_COLUMNS.filter((c) => c !== "time");

/** Apply the chosen data averaging to normalized rows. */
export function averageRows(rows: CpetRow[], settings: AveragingSettings): CpetRow[] {
  if (settings.mode === "none" || rows.length === 0) return rows;

  if (settings.mode === "breath") {
    const n = settings.breathWindow;
    return rows.map((_, i) => {
      const window = rows.slice(Math.max(0, i - n + 1), i + 1);
      const out: CpetRow = { time: rows[i].time, stage: rows[i].stage };
      for (const key of NUMERIC_KEYS) {
        const values = window
          .map((r) => r[key])
          .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
        if (values.length > 0) out[key] = trimmedMedian(values);
      }
      return out;
    });
  }

  const windowSec = Number(settings.mode.replace("s", ""));
  const buckets = new Map<number, CpetRow[]>();
  for (const row of rows) {
    const bucket = Math.floor(row.time / windowSec) * windowSec;
    const list = buckets.get(bucket) ?? [];
    list.push(row);
    buckets.set(bucket, list);
  }
  return [...buckets.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, list]) => {
      const out: CpetRow = {
        time: list.reduce((acc, r) => acc + r.time, 0) / list.length,
        // use the last known stage in the bucket (a bucket may cross a stage boundary)
        stage: list.reduce<number | null>((acc, r) => (r.stage !== null ? r.stage : acc), null),
      };
      for (const key of NUMERIC_KEYS) {
        const values = list
          .map((r) => r[key])
          .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
        if (values.length > 0) out[key] = values.reduce((a, b) => a + b, 0) / values.length;
      }
      return out;
    });
}

/** Full pipeline: raw rows -> normalized -> staged -> averaged. */
export function buildCpetRows(
  rawRows: Record<string, unknown>[],
  columnMapping: ColumnMapping,
  stageColumn: string | null,
  stageMapping: StageMapping,
  averaging: AveragingSettings,
  gasUnit: GasUnit = "auto",
): CpetRow[] {
  const normalized = normalizeRows(rawRows, columnMapping, gasUnit);
  const staged = applyStageMapping(rawRows, stageColumn, stageMapping, normalized);
  return averageRows(staged, averaging);
}

export function stageCounts(rows: CpetRow[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    const key = row.stage === null ? "unassigned" : `stage ${row.stage}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}
