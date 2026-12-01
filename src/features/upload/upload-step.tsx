import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileUp, UploadCloud } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { suggestColumnMapping } from "@/lib/column-mapping";
import { parseFile } from "@/lib/file-parser";
import { useSessionStore } from "@/store/use-session-store";
import { cn } from "@/lib/utils";

export function UploadStep() {
  const navigate = useNavigate();
  const fileMeta = useSessionStore((s) => s.fileMeta);
  const rawHeaders = useSessionStore((s) => s.rawHeaders);
  const setFileMeta = useSessionStore((s) => s.setFileMeta);
  const setRawData = useSessionStore((s) => s.setRawData);
  const setColumnMapping = useSessionStore((s) => s.setColumnMapping);

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setBusy(true);
      setError(null);
      try {
        const parsed = await parseFile(file);
        if (parsed.rows.length === 0 || parsed.headers.length === 0) {
          throw new Error("No data rows or headers found in the file.");
        }
        setFileMeta({
          name: file.name,
          size: file.size,
          type: file.type,
          uploadedAt: new Date().toISOString(),
        });
        setRawData(parsed.headers, parsed.rows);
        setColumnMapping(suggestColumnMapping(parsed.headers));
        navigate("?step=2");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not parse the file.");
      } finally {
        setBusy(false);
      }
    },
    [navigate, setFileMeta, setRawData, setColumnMapping],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload test data</CardTitle>
        <CardDescription>
          Drag and drop a .csv, .txt or .xlsx/.xls file, or click to browse. All
          parsing happens locally in the browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload file"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border px-6 py-12 text-center transition-colors",
            dragging && "border-primary bg-muted/50",
          )}
        >
          <UploadCloud className="size-8 text-muted-foreground" aria-hidden />
          <p className="text-sm font-medium">
            {busy ? "Parsing…" : "Drop a file here, or click to browse"}
          </p>
          <p className="text-xs text-muted-foreground">Supports .csv, .txt, .xlsx, .xls</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.txt,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        {fileMeta && (
          <div className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm">
            <FileUp className="size-4 text-muted-foreground" aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{fileMeta.name}</div>
              <div className="text-xs text-muted-foreground">
                {(fileMeta.size / 1024).toFixed(1)} KB · {rawHeaders.length} columns · parsed locally
              </div>
            </div>
            <Badge variant="secondary">loaded</Badge>
            <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
              Replace
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
