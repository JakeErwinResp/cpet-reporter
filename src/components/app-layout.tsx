import { Outlet, useLocation } from "react-router-dom";
import { SectionStepper } from "@/components/section-stepper";
import { SessionControls } from "@/components/session-controls";

export function AppLayout() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <span className="text-lg font-semibold tracking-tight">CPET Reporter</span>
          <SessionControls />
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 pb-3">
          <SectionStepper currentPath={location.pathname} />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
