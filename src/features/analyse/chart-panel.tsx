import type { ReactNode } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ChartPanelProps {
  title: string;
  expanded: boolean;
  onToggleExpand: () => void;
  highlighted?: boolean;
  children: ReactNode;
  className?: string;
  footer?: ReactNode;
}

export function ChartPanel({
  title,
  expanded,
  onToggleExpand,
  highlighted,
  children,
  className,
  footer,
}: ChartPanelProps) {
  return (
    <Card
      className={cn(
        "transition-shadow",
        expanded && "md:col-span-2 md:row-span-2",
        highlighted && "ring-2 ring-primary/60",
        className,
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button variant="ghost" size="icon-sm" onClick={onToggleExpand} aria-label={expanded ? "Collapse panel" : "Expand panel"}>
          {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {children}
        {footer}
      </CardContent>
    </Card>
  );
}
