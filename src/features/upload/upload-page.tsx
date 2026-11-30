import { SectionShell } from "@/components/section-shell";

export function UploadPage() {
  return (
    <SectionShell
      title="Upload"
      description="Upload test data, map columns and stages, and set data averaging."
    >
      <p className="text-sm text-muted-foreground">
        Drag-and-drop upload, column mapping, stage mapping and averaging
        controls will be built here.
      </p>
    </SectionShell>
  );
}
