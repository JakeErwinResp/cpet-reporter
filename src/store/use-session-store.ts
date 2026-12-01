import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AveragingSettings,
  ColumnMapping,
  CpetRow,
  Demographics,
  FileMeta,
  GasUnit,
  SessionState,
  SlopeState,
  StageMapping,
  ThresholdId,
  ThresholdState,
} from "@/types/cpet";
import { EMPTY_DEMOGRAPHICS } from "@/types/cpet";

interface SessionActions {
  setDemographics: (demographics: Demographics) => void;
  setFileMeta: (fileMeta: FileMeta | null) => void;
  setRawData: (rawHeaders: string[], rawRows: Record<string, unknown>[]) => void;
  setColumnMapping: (columnMapping: ColumnMapping) => void;
  setGasUnit: (gasUnit: GasUnit) => void;
  setStageColumn: (stageColumn: string | null) => void;
  setStageMapping: (stageMapping: StageMapping) => void;
  setAveraging: (averaging: AveragingSettings) => void;
  setRows: (rows: CpetRow[]) => void;
  setSlopeState: (id: string, slope: SlopeState) => void;
  setThresholdState: (id: ThresholdId, threshold: ThresholdState) => void;
  setReportLayout: (layout: string | null) => void;
  setInterpretation: (interpretation: string) => void;
  loadSessionState: (saved: Partial<SessionState>) => void;
  resetSession: () => void;
}

export type SessionStore = SessionState & SessionActions;

const initialState: SessionState = {
  version: 1,
  demographics: EMPTY_DEMOGRAPHICS,
  fileMeta: null,
  rawHeaders: [],
  rawRows: [],
  columnMapping: {},
  gasUnit: "auto",
  stageColumn: null,
  stageMapping: {},
  averaging: { mode: "none", breathWindow: 9 },
  rows: [],
  analysis: { slopes: {}, thresholds: {} },
  report: { layout: null, interpretation: "" },
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      ...initialState,
      setDemographics: (demographics) => set({ demographics }),
      setFileMeta: (fileMeta) => set({ fileMeta }),
      setRawData: (rawHeaders, rawRows) => set({ rawHeaders, rawRows }),
      setColumnMapping: (columnMapping) => set({ columnMapping }),
      setGasUnit: (gasUnit) => set({ gasUnit }),
      setStageColumn: (stageColumn) => set({ stageColumn }),
      setStageMapping: (stageMapping) => set({ stageMapping }),
      setAveraging: (averaging) => set({ averaging }),
      setRows: (rows) => set({ rows }),
      setSlopeState: (id, slope) =>
        set((state) => ({
          analysis: { ...state.analysis, slopes: { ...state.analysis.slopes, [id]: slope } },
        })),
      setThresholdState: (id, threshold) =>
        set((state) => ({
          analysis: {
            ...state.analysis,
            thresholds: { ...state.analysis.thresholds, [id]: threshold },
          },
        })),
      setReportLayout: (layout) =>
        set((state) => ({ report: { ...state.report, layout } })),
      setInterpretation: (interpretation) =>
        set((state) => ({ report: { ...state.report, interpretation } })),
      loadSessionState: (saved) => set((state) => ({ ...state, ...saved })),
      resetSession: () => set({ ...initialState }),
    }),
    {
      name: "cpet-session",
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
