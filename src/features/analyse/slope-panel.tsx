import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChartPanel } from "@/features/analyse/chart-panel";
import { ScatterChart } from "@/features/analyse/scatter-chart";
import { extent, fitLine, lineFromFit, lineIntercept, lineSlope } from "@/lib/analysis";
import type { Point } from "@/lib/analysis";
import { useSessionStore } from "@/store/use-session-store";
import type { LineState, SlopeState } from "@/types/cpet";

interface SlopePanelProps {
  id: string;
  title: string;
  points: Point[];
  points2?: Point[];
  xLabel: string;
  yLabel: string;
  y2Label?: string;
  pointColor: string;
  point2Color?: string;
  point2Filled?: boolean;
  yRatio?: number;
  roundStep?: number;
  xMaxOverride?: number;
  yMaxOverride?: number;
  yTicks?: number[];
  expanded: boolean;
  onToggleExpand: () => void;
  highlighted?: boolean;
  height?: number;
}

export function SlopePanel(props: SlopePanelProps) {
  const { id, points } = props;
  const slopeState = useSessionStore((s) => s.analysis.slopes[id]);
  const setSlopeState = useSessionStore((s) => s.setSlopeState);

  const [draft, setDraft] = useState<LineState | null>(null);
  const [draftWindow, setDraftWindow] = useState<{ x1: number; x2: number } | null>(null);

  const fullRange = useMemo(() => extent(points, "x"), [points]);
  const activeWindow = draftWindow ?? slopeState?.window ?? null;

  // auto-fit over the points inside the current window
  const auto = useMemo(() => {
    if (points.length < 2) return null;
    const w = activeWindow ?? { x1: fullRange[0], x2: fullRange[1] };
    const inWindow = points.filter((p) => p.x >= w.x1 && p.x <= w.x2);
    if (inWindow.length < 2) return null;
    const fit = fitLine(inWindow);
    return {
      window: w,
      line: lineFromFit(fit, w.x1, w.x2),
      slope: fit.slope,
      intercept: fit.intercept,
    };
  }, [points, activeWindow, fullRange]);

  // auto-fit on first render; never clobber a dirty (manually adjusted) state
  useEffect(() => {
    if (!slopeState && auto) {
      const state: SlopeState = {
        id,
        label: props.title,
        xParam: props.xLabel,
        yParam: props.yLabel,
        window: auto.window,
        auto: { slope: auto.slope, intercept: auto.intercept },
        manual: null,
        dirty: false,
      };
      setSlopeState(id, state);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slopeState, auto, id]);

  const activeLine = draft ?? slopeState?.manual ?? (auto ? auto.line : null);

  const commit = (line: LineState) => {
    setDraft(null);
    if (!slopeState) return;
    setSlopeState(id, { ...slopeState, manual: line, dirty: true });
  };

  const commitWindow = (w: { x1: number; x2: number }) => {
    setDraftWindow(null);
    if (!slopeState) return;
    const inWindow = points.filter((p) => p.x >= w.x1 && p.x <= w.x2);
    const fit = inWindow.length >= 2 ? fitLine(inWindow) : null;
    setSlopeState(id, {
      ...slopeState,
      window: w,
      auto: fit ? { slope: fit.slope, intercept: fit.intercept } : slopeState.auto,
      // a manually adjusted line stays; otherwise the active line follows the new auto-fit
    });
  };

  const rerunAuto = () => {
    if (!auto || !slopeState) return;
    setDraft(null);
    setDraftWindow(null);
    setSlopeState(id, {
      ...slopeState,
      window: auto.window,
      auto: { slope: auto.slope, intercept: auto.intercept },
      manual: null,
      dirty: false,
    });
  };

  const readout =
    activeLine != null
      ? `slope ${lineSlope(activeLine).toFixed(3)} · intercept ${lineIntercept(activeLine).toFixed(2)}`
      : "no data";

  return (
    <ChartPanel
      title={props.title}
      expanded={props.expanded}
      onToggleExpand={props.onToggleExpand}
      highlighted={props.highlighted}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{readout}{slopeState?.dirty ? " · manually adjusted" : " · auto-fit"}</span>
          <Button variant="outline" size="sm" onClick={rerunAuto} disabled={!auto}>
            Re-run auto-fit
          </Button>
        </div>
      }
    >
      {points.length === 0 ? (
        <p className="text-sm text-muted-foreground">No data for this chart yet.</p>
      ) : (
        <ScatterChart
          points={points}
          points2={props.points2}
          xLabel={props.xLabel}
          yLabel={props.yLabel}
          y2Label={props.y2Label}
          pointColor={props.pointColor}
          point2Color={props.point2Color}
          point2Filled={props.point2Filled}
          yRatio={props.yRatio}
          roundStep={props.roundStep}
          xMaxOverride={props.xMaxOverride}
          yMaxOverride={props.yMaxOverride}
          yTicks={props.yTicks}
          height={props.height}
          window={activeWindow ?? (auto ? auto.window : null)}
          onWindowChange={(w) => setDraftWindow(w)}
          onWindowCommit={commitWindow}
          lines={activeLine ? [activeLine] : []}
          onLinesChange={(ls) => setDraft(ls[0] ?? null)}
          onLinesCommit={(ls) => {
            if (ls[0]) commit(ls[0]);
          }}
        />
      )}
    </ChartPanel>
  );
}
