import { useSearchParams } from "react-router-dom";
import { SectionShell } from "@/components/section-shell";
import { AveragingStep } from "@/features/upload/averaging-step";
import { ColumnMappingStep } from "@/features/upload/column-mapping-step";
import { StageMappingStep } from "@/features/upload/stage-mapping-step";
import { UploadStep } from "@/features/upload/upload-step";
import { clampStep, getSection } from "@/lib/sections";

export function UploadPage() {
  const [searchParams] = useSearchParams();
  const section = getSection("/upload");
  const step = clampStep(Number(searchParams.get("step") ?? 1), section);

  return (
    <SectionShell
      title="Upload"
      description="Upload test data, map columns and stages, and set data averaging."
    >
      {step === 1 && <UploadStep />}
      {step === 2 && <ColumnMappingStep />}
      {step === 3 && <StageMappingStep />}
      {step === 4 && <AveragingStep />}
    </SectionShell>
  );
}
