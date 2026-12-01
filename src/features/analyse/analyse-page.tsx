import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionShell } from "@/components/section-shell";
import { BreakpointPanel } from "@/features/analyse/breakpoint-panel";
import { ScatterChart } from "@/features/analyse/scatter-chart";
import { SlopePanel } from "@/features/analyse/slope-panel";
import { analysisRows, extent, roundUpTo, series } from "@/lib/analysis";
import { clampStep, getSection } from "@/lib/sections";
import { isDemographicsComplete } from "@/lib/ship-reference";
import { useSessionStore } from "@/store/use-session-store";

type PanelId = "p1" | "p2" | "p3" | "p4";

const GRID_HEIGHT = 420;
const OVERLAY_HEIGHT = 520;
const STACK_HEIGHT = 240;

export function AnalysePage() {
  const [searchParams] = useSearchParams();
  const section = getSection("/analyse");
  const step = clampStep(Number(searchParams.get("step") ?? 1), section);

  const rows = useSessionStore((s) => s.rows);
  const demographics = useSessionStore((s) => s.demographics);
  const [expanded, setExpanded] = useState<PanelId | null>(null);

  const data = useMemo(() => analysisRows(rows), [rows]);

  const seriesData = useMemo(() => {
    return {
      // Panel 1: work efficiency — X load (W), left VO2 L/min, right VCO2 L/min
      p1: series(data, "load", "vo2", 1, 1000),
      p1b: series(data, "load", "vco2", 1, 1000),
      // Panel 2: VT1 — X VO2 L/min, Y VCO2 L/min
      p2: series(data, "vo2", "vco2", 1000, 1000),
      // Panel 2 expanded: ratios and end-tidal gases vs VO2
      p2ratios: series(data, "vo2", "ve_vo2", 1000, 1),
      p2ratios2: series(data, "vo2", "ve_vco2", 1000, 1),
      p2pet: series(data, "vo2", "peto2", 1000, 1),
      p2pet2: series(data, "vo2", "petco2", 1000, 1),
      // Panel 3: VT2 — X VCO2 L/min, Y VE L/min
      p3: series(data, "vco2", "ve", 1000, 1),
      // Panel 4: chronotropic — X VO2 L/min, Y HR
      p4: series(data, "vo2", "hr", 1000, 1),
    };
  }, [data]);

  const mvvPredicted = useMemo(() => {
    if (!isDemographicsComplete(demographics) || demographics.fev1 === null) return null;
    return demographics.fev1 * 35;
  }, [demographics]);

  const peakVeData = useMemo(() => extent(seriesData.p3, "y")[1], [seriesData.p3]);

  // Shared gas scaling: max of VO2/VCO2 (L/min) rounded up to the next 0.5,
  // used for every VO2/VCO2 axis across all panels.
  const gasMax = useMemo(() => {
    const maxima = [
      extent(seriesData.p2, "x")[1], // VO2 L/min
      extent(seriesData.p2, "y")[1], // VCO2 L/min
      extent(seriesData.p3, "x")[1], // VCO2 L/min
      extent(seriesData.p4, "x")[1], // VO2 L/min
    ].filter((v) => Number.isFinite(v));
    if (maxima.length === 0) return 1;
    return roundUpTo(Math.max(...maxima), 0.5);
  }, [seriesData]);

  // Panel 3 (VE vs VCO2) is the exception: VE rounded up to the next 20 L/min,
  // VCO2 axis at 30:1 (xMax = yMax / 30, e.g. 120 L/min -> 4 L/min)
  const p3yMax = Math.max(20, roundUpTo(Math.max(peakVeData, mvvPredicted ?? 0), 20));
  const p3xMax = p3yMax / 30;
  const p1xMax = roundUpTo(gasMax * 100, 10); // work rate at 100:1 (2.0 L/min <-> 200 W)

  const ratiosMax = Math.max(
    extent(seriesData.p2ratios, "y")[1],
    extent(seriesData.p2ratios2, "y")[1],
    0,
  );
  const petMax = Math.max(
    extent(seriesData.p2pet, "y")[1],
    extent(seriesData.p2pet2, "y")[1],
    0,
  );

  if (rows.length === 0) {
    return (
      <SectionShell title="Analyse" description="Interactive slope and threshold charts.">
        <Card>
          <CardHeader>
            <CardTitle>No data uploaded yet</CardTitle>
            <CardDescription>Upload and process a test file first.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" render={<Link to="/upload?step=1" />}>
              Go to upload
            </Button>
          </CardContent>
        </Card>
      </SectionShell>
    );
  }

  const toggle = (id: PanelId) => setExpanded((cur) => (cur === id ? null : id));

  const slopeHighlight = step === 1;
  const thresholdHighlight = step === 2;

  const renderPanel = (id: PanelId, expandedView: boolean) => {
    const height = expandedView ? OVERLAY_HEIGHT : GRID_HEIGHT;
    switch (id) {
      case "p1":
        return (
          <SlopePanel
            id="vo2-w"
            title="Panel 1 · Work efficiency (VO₂–W slope)"
            points={seriesData.p1}
            points2={seriesData.p1b}
            xLabel="Work rate (W)"
            yLabel="VO₂ (L/min)"
            y2Label="VCO₂ (L/min)"
            pointColor="#dc2626"
            point2Color="#2563eb"
            point2Filled
            xMaxOverride={p1xMax}
            yMaxOverride={gasMax}
            expanded={expandedView}
            onToggleExpand={() => toggle("p1")}
            highlighted={slopeHighlight}
            height={height}
          />
        );
      case "p2":
        return (
          <BreakpointPanel
            id="vt1"
            title="Panel 2 · VT1 (V-slope: VCO₂ vs VO₂)"
            points={seriesData.p2}
            xLabel="VO₂ (L/min)"
            yLabel="VCO₂ (L/min)"
            pointColor="#2563eb"
            xMaxOverride={gasMax}
            yMaxOverride={gasMax}
            expanded={expandedView}
            onToggleExpand={() => toggle("p2")}
            highlighted={thresholdHighlight}
            height={expandedView ? 420 : GRID_HEIGHT}
            expandedContent={(bp, setBp) => (
              <div className="grid gap-4">
                <ScatterChart
                  points={seriesData.p2ratios}
                  points2={seriesData.p2ratios2}
                  xLabel="VO₂ (L/min)"
                  yLabel="VE/VO₂"
                  y2Label="VE/VCO₂"
                  pointColor="#dc2626"
                  point2Color="#2563eb"
                  xMaxOverride={gasMax}
                  yMaxOverride={Math.max(60, ratiosMax)}
                  lines={[]}
                  onLinesChange={() => {}}
                  onLinesCommit={() => {}}
                  breakpointX={bp}
                  onBreakpointChange={setBp}
                  onBreakpointCommit={setBp}
                  height={STACK_HEIGHT}
                />
                <ScatterChart
                  points={seriesData.p2pet}
                  points2={seriesData.p2pet2}
                  xLabel="VO₂ (L/min)"
                  yLabel="PET_O₂ (mmHg)"
                  y2Label="PET_CO₂ (mmHg)"
                  pointColor="#dc2626"
                  point2Color="#2563eb"
                  xMaxOverride={gasMax}
                  yMaxOverride={Math.max(140, petMax)}
                  lines={[]}
                  onLinesChange={() => {}}
                  onLinesCommit={() => {}}
                  breakpointX={bp}
                  onBreakpointChange={setBp}
                  onBreakpointCommit={setBp}
                  height={STACK_HEIGHT}
                />
              </div>
            )}
          />
        );
      case "p3":
        return (
          <BreakpointPanel
            id="vt2"
            title="Panel 3 · VT2 (VE vs VCO₂)"
            points={seriesData.p3}
            xLabel="VCO₂ (L/min)"
            yLabel="VE (L/min)"
            pointColor="#16a34a"
            xMaxOverride={p3xMax}
            yMaxOverride={p3yMax}
            expanded={expandedView}
            onToggleExpand={() => toggle("p3")}
            highlighted={thresholdHighlight}
            height={height}
          />
        );
      case "p4":
        return (
          <SlopePanel
            id="hr-vo2"
            title="Panel 4 · Chronotropic index (HR–VO₂ slope)"
            points={seriesData.p4}
            xLabel="VO₂ (L/min)"
            yLabel="HR (bpm)"
            pointColor="#7c3aed"
            xMaxOverride={gasMax}
            yMaxOverride={220}
            yTicks={[0, 50, 100, 150, 200, 220]}
            expanded={expandedView}
            onToggleExpand={() => toggle("p4")}
            highlighted={slopeHighlight}
            height={height}
          />
        );
    }
  };

  const panelTitles: Record<PanelId, string> = {
    p1: "Panel 1 · Work efficiency",
    p2: "Panel 2 · VT1",
    p3: "Panel 3 · VT2",
    p4: "Panel 4 · Chronotropic index",
  };

  const gridOrder: PanelId[] = ["p1", "p2", "p3", "p4"];

  return (
    <SectionShell
      title="Analyse"
      description={
        step === 1
          ? "Step 1 — slopes: adjust the slope lines, then Next for thresholds."
          : "Step 2 — thresholds: adjust V-slope lines and the independent breakpoint (VT1/VT2)."
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {gridOrder.map((id) =>
          expanded === id ? (
            <Card key={id} className="flex items-center justify-center border-dashed">
              <CardContent className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
                <span>{panelTitles[id]} is expanded</span>
                <Button variant="outline" size="sm" onClick={() => setExpanded(null)}>
                  Collapse
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div key={id}>{renderPanel(id, false)}</div>
          ),
        )}
      </div>
      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/50 p-4 md:p-8"
          onClick={() => setExpanded(null)}
          role="dialog"
          aria-modal="true"
          aria-label={panelTitles[expanded]}
        >
          <div
            className="w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderPanel(expanded, true)}
          </div>
        </div>
      )}
    </SectionShell>
  );
}
