export interface SectionDef {
  id: string;
  label: string;
  path: string;
  steps: number;
}

export const SECTIONS: SectionDef[] = [
  { id: "prepare", label: "Prepare", path: "/prepare", steps: 2 },
  { id: "upload", label: "Upload", path: "/upload", steps: 4 },
  { id: "analyse", label: "Analyse", path: "/analyse", steps: 2 },
  { id: "report", label: "Report", path: "/report", steps: 2 },
];

export function getSection(pathname: string): SectionDef {
  return SECTIONS.find((section) => pathname.startsWith(section.path)) ?? SECTIONS[0];
}

export function clampStep(step: number, section: SectionDef): number {
  if (!Number.isFinite(step)) return 1;
  return Math.min(Math.max(Math.trunc(step), 1), section.steps);
}
