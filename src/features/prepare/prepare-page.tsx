import { SectionShell } from "@/components/section-shell";

export function PreparePage() {
  return (
    <SectionShell
      title="Prepare"
      description="Enter demographic information and generate reference values."
    >
      <p className="text-sm text-muted-foreground">
        Demographics form, reference values and suggested protocol will be
        built here.
      </p>
    </SectionShell>
  );
}
