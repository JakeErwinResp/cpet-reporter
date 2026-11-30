import { SectionShell } from "@/components/section-shell";

export function AnalysePage() {
  return (
    <SectionShell
      title="Analyse"
      description="Calculate slope values and ventilatory thresholds on interactive charts."
    >
      <p className="text-sm text-muted-foreground">
        Visx scatter charts with draggable slope and breakpoint lines will be
        built here.
      </p>
    </SectionShell>
  );
}
