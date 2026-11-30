import { SectionShell } from "@/components/section-shell";

export function ReportPage() {
  return (
    <SectionShell
      title="Report"
      description="Generate a report layout, review tabular results and write an interpretation."
    >
      <p className="text-sm text-muted-foreground">
        Report layouts, results table and interpretation editor with PDF/print
        export will be built here.
      </p>
    </SectionShell>
  );
}
