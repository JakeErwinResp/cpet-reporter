import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionShell } from "@/components/section-shell";
import { BreakpointPanel } from "@/features/analyse/breakpoint-panel";
import { ScatterChart } from "@/features/analyse/scatter-chart";
import { SlopePanel } from "@/features/analyse/slope-panel";
import { analysisRows, extent, series } from "@/lib/analysis";
import { clampStep, getSection } from "@/lib/sections";
import { isDemographicsComplete } from "@/lib/ship-reference";
import { useSessionStore } from "@/store/use-session-store";

export function AnalysePage() {
  const [searchParams] = useSearchParams();
  const section = getSection("/analyse");
  const step = clampStep(Number(searchParams.get("step") ?? 1), section);

  const rows = useSessionStore((s) => s.rows);
  const demographics = useSessionStore((s) => s.demographics);
  const [expanded, setExpanded] = useState<string | null>(null);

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
  const p3yMax = Math.max(peakVeData, mvvPredicted ?? 0);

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

  const toggle = (id: string) => setExpanded((cur) => (cur === id ? null : id));

  const slopeHighlight = step === 1;
  const thresholdHighlight = step === 2;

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
          yRatio={100}
          roundStep={0.5}
          expanded={expanded === "p1"}
          onToggleExpand={() => toggle("p1")}
          highlighted={slopeHighlight}
        />
        <BreakpointPanel
          id="vt1"
          title="Panel 2 · VT1 (V-slope: VCO₂ vs VO₂)"
          points={seriesData.p2}
          xLabel="VO₂ (L/min)"
          yLabel="VCO₂ (L/min)"
          pointColor="#2563eb"
          yRatio={1}
          roundStep={0.5}
          expanded={expanded === "p2"}
          onToggleExpand={() => toggle("p2")}
          highlighted={thresholdHighlight}
          expandedContent={(bp, setBp) => (
            <div className="grid gap-4 lg:grid-cols-1">
              <ScatterChart
                points={seriesData.p2ratios}
                points2={seriesData.p2ratios2}
                xLabel="VO₂ (L/min)"
                yLabel="VE/VO₂"
                y2Label="VE/VCO₂"
                pointColor="#dc2626"
                point2Color="#2563eb"
                yMaxOverride={Math.max(60, ratiosMax)}
                lines={[]}
                onLinesChange={() => {}}
                onLinesCommit={() => {}}
                breakpointX={bp}
                onBreakpointChange={setBp}
                onBreakpointCommit={setBp}
                height={220}
              />
              <ScatterChart
                points={seriesData.p2pet}
                points2={seriesData.p2pet2}
                xLabel="VO₂ (L/min)"
                yLabel="PET_O₂ (mmHg)"
                y2Label="PET_CO₂ (mmHg)"
                pointColor="#dc2626"
                point2Color="#2563eb"
                yMaxOverride={Math.max(140, petMax)}
                lines={[]}
                onLinesChange={() => {}}
                onLinesCommit={() => {}}
                breakpointX={bp}
                onBreakpointChange={setBp}
                onBreakpointCommit={setBp}
                height={220}
              />
            </div>
          )}
        />
        <BreakpointPanel
          id="vt2"
          title="Panel 3 · VT2 (VE vs VCO₂)"
          points={seriesData.p3}
          xLabel="VCO₂ (L/min)"
          yLabel="VE (L/min)"
          pointColor="#16a34a"
          yRatio={1 / 30}
          yMaxOverride={p3yMax}
          expanded={expanded === "p3"}
          onToggleExpand={() => toggle("p3")}
          highlighted={thresholdHighlight}
        />
        <SlopePanel
          id="hr-vo2"
          title="Panel 4 · Chronotropic index (HR–VO₂ slope)"
          points={seriesData.p4}
          xLabel="VO₂ (L/min)"
          yLabel="HR (bpm)"
          pointColor="#7c3aed"
          roundStep={0.5}
          yMaxOverride={220}
          yTicks={[0, 50, 100, 150, 200, 220]}
          expanded={expanded === "p4"}
          onToggleExpand={() => toggle("p4")}
          highlighted={slopeHighlight}
        />
      </div>
    </SectionShell>
  );
}
