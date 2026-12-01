import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ChartPanel } from "@/features/analyse/chart-panel";
import { ScatterChart } from "@/features/analyse/scatter-chart";
import {
  extent,
  intersectionX,
  lineIntercept,
  lineSlope,
  vSlope,
} from "@/lib/analysis";
import type { Point } from "@/lib/analysis";
import { useSessionStore } from "@/store/use-session-store";
import type { LineState, ThresholdId, ThresholdState } from "@/types/cpet";

interface BreakpointPanelProps {
  id: ThresholdId;
  title: string;
  points: Point[];
  xLabel: string;
  yLabel: string;
  pointColor: string;
  yRatio?: number;
  roundStep?: number;
  xMaxOverride?: number;
  yMaxOverride?: number;
  expanded: boolean;
  onToggleExpand: () => void;
  highlighted?: boolean;
  height?: number;
  /** extra charts rendered when expanded (e.g. Panel 2's 1×3 stack) */
  expandedContent?: (breakpointX: number | null, setBreakpointX: (x: number | null) => void) => ReactNode;
  onBreakpointCommitExtra?: (x: number | null) => void;
}

export function BreakpointPanel(props: BreakpointPanelProps) {
  const { id, points } = props;
  const threshold = useSessionStore((s) => s.analysis.thresholds[id]);
  const setThresholdState = useSessionStore((s) => s.setThresholdState);

  const auto = useMemo(() => {
    const result = vSlope(points);
    if (!result) return null;
    return result;
  }, [points]);

  // auto-fit on first render; never clobber a dirty (manually adjusted) state
  useEffect(() => {
    if (!threshold && auto) {
      const state: ThresholdState = {
        id,
        label: props.title,
        xParam: props.xLabel,
        yParam: props.yLabel,
        auto: { line1: auto.line1, line2: auto.line2, breakpointX: auto.breakpointX },
        manual: null,
        dirty: false,
      };
      setThresholdState(id, state);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threshold, auto, id]);

  const [draftLines, setDraftLines] = useState<[LineState, LineState] | null>(null);
  const [draftBp, setDraftBp] = useState<number | null>(null);

  const activeLines: [LineState, LineState] | null =
    draftLines ??
    (threshold?.manual
      ? [threshold.manual.line1, threshold.manual.line2]
      : auto
        ? [auto.line1, auto.line2]
        : null);
  const activeBp =
    draftBp ?? (threshold?.manual ? threshold.manual.breakpointX : auto?.breakpointX ?? null);

  const commitLines = (ls: LineState[]) => {
    setDraftLines(null);
    if (!threshold || !ls[0] || !ls[1]) return;
    setThresholdState(id, {
      ...threshold,
      manual: { line1: ls[0], line2: ls[1], breakpointX: activeBp ?? threshold.auto?.breakpointX ?? 0 },
      dirty: true,
    });
  };

  const commitBp = (x: number | null) => {
    setDraftBp(null);
    if (!threshold || x === null) return;
    const manual = threshold.manual ?? threshold.auto;
    if (!manual) return;
    setThresholdState(id, { ...threshold, manual: { ...manual, breakpointX: x }, dirty: true });
    props.onBreakpointCommitExtra?.(x);
  };

  const rerunAuto = () => {
    if (!auto || !threshold) return;
    setDraftLines(null);
    setDraftBp(null);
    setThresholdState(id, {
      ...threshold,
      auto: { line1: auto.line1, line2: auto.line2, breakpointX: auto.breakpointX },
      manual: null,
      dirty: false,
    });
  };

  const [xMin, xMax] = extent(points, "x");
  const snapX =
    activeLines && intersectionX(activeLines[0], activeLines[1]) !== null
      ? Math.min(Math.max(intersectionX(activeLines[0], activeLines[1])!, xMin), xMax)
      : null;

  const readout =
    activeLines && activeBp !== null
      ? `line1 ${lineSlope(activeLines[0]).toFixed(3)} (${lineIntercept(activeLines[0]).toFixed(2)}) · line2 ${lineSlope(activeLines[1]).toFixed(3)} (${lineIntercept(activeLines[1]).toFixed(2)}) · breakpoint x=${activeBp.toFixed(3)}`
      : "no data";

  return (
    <ChartPanel
      title={props.title}
      expanded={props.expanded}
      onToggleExpand={props.onToggleExpand}
      highlighted={props.highlighted}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">{readout}{threshold?.dirty ? " · manually adjusted" : " · auto-fit"}</span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={snapX === null}
              onClick={() => {
                if (snapX !== null) {
                  setDraftBp(snapX);
                  commitBp(snapX);
                }
              }}
            >
              Snap breakpoint to intersection
            </Button>
            <Button variant="outline" size="sm" onClick={rerunAuto} disabled={!auto}>
              Re-run auto-fit
            </Button>
          </div>
        </div>
      }
    >
      {points.length < 6 ? (
        <p className="text-sm text-muted-foreground">Not enough data points for a two-segment fit.</p>
      ) : (
        <>
          <ScatterChart
            points={points}
            xLabel={props.xLabel}
            yLabel={props.yLabel}
            pointColor={props.pointColor}
            yRatio={props.yRatio}
            roundStep={props.roundStep}
            xMaxOverride={props.xMaxOverride}
            yMaxOverride={props.yMaxOverride}
            lines={activeLines ?? []}
            onLinesChange={(ls) => setDraftLines(ls.length >= 2 ? [ls[0], ls[1]] : null)}
            onLinesCommit={commitLines}
            breakpointX={activeBp}
            onBreakpointChange={(x) => setDraftBp(x)}
            onBreakpointCommit={commitBp}
            height={props.height}
          />
          {props.expanded && props.expandedContent?.(activeBp, (x) => { setDraftBp(x); commitBp(x); })}
        </>
      )}
    </ChartPanel>
  );
}
