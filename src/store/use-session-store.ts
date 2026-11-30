import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AveragingSettings,
  ColumnMapping,
  CpetRow,
  Demographics,
  FileMeta,
  SessionState,
  SlopeResult,
  StageMapping,
  ThresholdId,
  ThresholdResult,
} from "@/types/cpet";
import { EMPTY_DEMOGRAPHICS } from "@/types/cpet";

interface SessionActions {
  setDemographics: (demographics: Demographics) => void;
  setFileMeta: (fileMeta: FileMeta | null) => void;
  setColumnMapping: (columnMapping: ColumnMapping) => void;
  setStageMapping: (stageMapping: StageMapping) => void;
  setAveraging: (averaging: AveragingSettings) => void;
  setRows: (rows: CpetRow[]) => void;
  setSlopes: (slopes: SlopeResult[]) => void;
  setThreshold: (id: ThresholdId, threshold: ThresholdResult) => void;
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
  columnMapping: {},
  stageMapping: {},
  averaging: { mode: "none", breathWindow: 9 },
  rows: [],
  analysis: { slopes: [], thresholds: {} },
  report: { layout: null, interpretation: "" },
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      ...initialState,
      setDemographics: (demographics) => set({ demographics }),
      setFileMeta: (fileMeta) => set({ fileMeta }),
      setColumnMapping: (columnMapping) => set({ columnMapping }),
      setStageMapping: (stageMapping) => set({ stageMapping }),
      setAveraging: (averaging) => set({ averaging }),
      setRows: (rows) => set({ rows }),
      setSlopes: (slopes) =>
        set((state) => ({ analysis: { ...state.analysis, slopes } })),
      setThreshold: (id, threshold) =>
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
