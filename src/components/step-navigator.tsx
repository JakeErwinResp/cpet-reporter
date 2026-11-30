import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SECTIONS, clampStep, getSection } from "@/lib/sections";

export function StepNavigator() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const section = getSection(location.pathname);
  const step = clampStep(Number(searchParams.get("step") ?? 1), section);
  const sectionIndex = SECTIONS.findIndex((item) => item.id === section.id);

  const goTo = (path: string, targetStep: number) =>
    navigate(`${path}?step=${targetStep}`);

  const canGoPrev = step > 1 || sectionIndex > 0;
  const canGoNext = step < section.steps || sectionIndex < SECTIONS.length - 1;

  const handlePrev = () => {
    if (step > 1) goTo(section.path, step - 1);
    else if (sectionIndex > 0) goTo(SECTIONS[sectionIndex - 1].path, 1);
  };

  const handleNext = () => {
    if (step < section.steps) goTo(section.path, step + 1);
    else if (sectionIndex < SECTIONS.length - 1)
      goTo(SECTIONS[sectionIndex + 1].path, 1);
  };

  return (
    <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
      <Button variant="outline" onClick={handlePrev} disabled={!canGoPrev}>
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">
        Step {step} of {section.steps}
      </span>
      <Button onClick={handleNext} disabled={!canGoNext}>
        Next
      </Button>
    </div>
  );
}
