import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { SECTIONS } from "@/lib/sections";
import { cn } from "@/lib/utils";

interface SectionStepperProps {
  currentPath: string;
}

export function SectionStepper({ currentPath }: SectionStepperProps) {
  const currentIndex = SECTIONS.findIndex((section) =>
    currentPath.startsWith(section.path),
  );
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {SECTIONS.map((section, index) => {
        const isCurrent = index === currentIndex;
        const isDone = index < currentIndex;
        return (
          <li key={section.id} className="flex items-center gap-2">
            <Link
              to={`${section.path}?step=1`}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : isDone
                    ? "border-border bg-muted text-foreground"
                    : "border-border text-muted-foreground",
              )}
            >
              {isDone && <Check className="size-3.5" aria-hidden />}
              <span>{index + 1}.</span>
              <span>{section.label}</span>
            </Link>
            {index < SECTIONS.length - 1 && (
              <span className="text-muted-foreground" aria-hidden>
                →
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
