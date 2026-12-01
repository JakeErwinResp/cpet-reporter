import Fuse from "fuse.js";
import { CANONICAL_COLUMNS, type CanonicalColumn } from "@/lib/cpet-constants";
import type { ColumnMapping } from "@/types/cpet";

/**
 * Fuzzy matching of uploaded headers to canonical CPET columns.
 * A mapping value is either a raw header name, or a "calc:..." token
 * for columns that can be derived from other columns.
 */

export const CALC_OPTIONS: Partial<Record<CanonicalColumn, { token: string; label: string }>> = {
  ve_vo2: { token: "calc:ve/vo2", label: "Calculate as VE / VO2" },
  ve_vco2: { token: "calc:ve/vco2", label: "Calculate as VE / VCO2" },
};

const ALIASES: Record<CanonicalColumn, string[]> = {
  time: ["time", "t", "elapsed time", "time s", "sec", "seconds"],
  vo2: ["vo2", "v'o2", "vo2 stpd", "o2 uptake", "vo2 ml/min"],
  vco2: ["vco2", "v'co2", "vco2 stpd", "co2 output"],
  ve: ["ve", "v'e", "ventilation", "minute ventilation", "ve l/min"],
  hr: ["hr", "heart rate", "pulse", "bpm"],
  load: ["load", "power", "watts", "watt", "wr", "work rate", "workload"],
  ve_vo2: ["ve/vo2", "eqo2", "ventilatory equivalent o2", "ve/vo2 ratio"],
  ve_vco2: ["ve/vco2", "eqco2", "ventilatory equivalent co2", "ve/vco2 ratio"],
  peto2: ["peto2", "pet o2", "end-tidal o2", "feo2", "peto2 mmhg"],
  petco2: ["petco2", "pet co2", "end-tidal co2", "feco2", "petco2 mmhg"],
};

interface AliasEntry {
  canonical: CanonicalColumn;
  alias: string;
}

const ALIAS_ENTRIES: AliasEntry[] = (
  Object.entries(ALIASES) as [CanonicalColumn, string[]][]
).flatMap(([canonical, aliases]) => aliases.map((alias) => ({ canonical, alias })));

export function suggestColumnMapping(headers: string[]): ColumnMapping {
  const fuse = new Fuse(ALIAS_ENTRIES, {
    keys: ["alias"],
    threshold: 0.35,
    includeScore: true,
  });
  const mapping: ColumnMapping = {};
  const used = new Set<string>();
  for (const header of headers) {
    const normalized = header.toLowerCase().trim();
    // exact / substring match against aliases first
    let best: { canonical: CanonicalColumn; header: string } | null = null;
    for (const [canonical, aliases] of Object.entries(ALIASES) as [CanonicalColumn, string[]][]) {
      if (mapping[canonical] || used.has(header)) continue;
      if (aliases.some((alias) => normalized === alias || normalized.includes(alias))) {
        best = { canonical, header };
        break;
      }
    }
    if (!best) {
      const results = fuse.search(normalized, { limit: 1 });
      if (results.length > 0) {
        const canonical = results[0].item.canonical;
        if (!mapping[canonical]) best = { canonical, header };
      }
    }
    if (best) {
      mapping[best.canonical] = best.header;
      used.add(best.header);
    }
  }
  return mapping;
}

export function mappingCompleteness(mapping: ColumnMapping): number {
  const mapped = CANONICAL_COLUMNS.filter((c) => mapping[c] && mapping[c] !== "").length;
  return Math.round((mapped / CANONICAL_COLUMNS.length) * 100);
}
