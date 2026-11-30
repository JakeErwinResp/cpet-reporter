import { useRef } from "react";
import type { ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  SESSION_FILE_EXTENSION,
  loadSession,
  saveSession,
} from "@/lib/session-manager";

export function SessionControls() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) loadSession(file);
    event.target.value = "";
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={saveSession}>
        Save session
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept={SESSION_FILE_EXTENSION}
        className="hidden"
        onChange={handleFileChange}
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => fileInputRef.current?.click()}
      >
        Load session
      </Button>
    </div>
  );
}
