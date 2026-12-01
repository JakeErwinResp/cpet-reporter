import { useSessionStore } from "@/store/use-session-store";
import type { SessionState } from "@/types/cpet";

export const SESSION_FILE_EXTENSION = ".cpet";

const STATE_KEYS = [
  "version",
  "demographics",
  "fileMeta",
  "rawHeaders",
  "rawRows",
  "columnMapping",
  "gasUnit",
  "stageColumn",
  "stageMapping",
  "averaging",
  "rows",
  "analysis",
  "report",
] as const;

export function exportSessionState(): SessionState {
  const state = useSessionStore.getState();
  const payload: Partial<SessionState> = {};
  for (const key of STATE_KEYS) {
    payload[key] = state[key] as never;
  }
  return payload as SessionState;
}

export function saveSession(): void {
  const blob = new Blob([JSON.stringify(exportSessionState(), null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const date = new Date().toISOString().split("T")[0];
  link.download = `cpet-session-${date}${SESSION_FILE_EXTENSION}`;
  link.click();
  URL.revokeObjectURL(url);
}

export function loadSession(file: File): void {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result)) as Partial<SessionState>;
      useSessionStore.getState().loadSessionState(parsed);
    } catch (error) {
      console.error("Could not load session file", error);
    }
  };
  reader.readAsText(file);
}
