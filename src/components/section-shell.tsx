import type { ReactNode } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { StepNavigator } from "@/components/step-navigator";
import { clampStep, getSection } from "@/lib/sections";

interface SectionShellProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

export function SectionShell({ title, description, children }: SectionShellProps) {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const section = getSection(location.pathname);
  const step = clampStep(Number(searchParams.get("step") ?? 1), section);
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
        <p className="text-xs text-muted-foreground">
          {section.label} — step {step} of {section.steps}
        </p>
      </div>
      {children}
      <StepNavigator />
    </div>
  );
}
