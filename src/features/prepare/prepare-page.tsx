import { useSearchParams } from "react-router-dom";
import { SectionShell } from "@/components/section-shell";
import { DemographicsForm } from "@/features/prepare/demographics-form";
import { ReferenceResults } from "@/features/prepare/reference-results";
import { clampStep, getSection } from "@/lib/sections";

export function PreparePage() {
  const [searchParams] = useSearchParams();
  const section = getSection("/prepare");
  const step = clampStep(Number(searchParams.get("step") ?? 1), section);

  return (
    <SectionShell
      title="Prepare"
      description="Enter demographic information and generate reference values."
    >
      {step === 1 ? <DemographicsForm /> : <ReferenceResults />}
    </SectionShell>
  );
}
