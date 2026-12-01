import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { buildCpetRows, stageCounts } from "@/lib/cpet-transform";
import { useSessionStore } from "@/store/use-session-store";
import type { AveragingMode } from "@/types/cpet";

const MODES: { value: AveragingMode; label: string }[] = [
  { value: "none", label: "No averaging (raw breath-by-breath)" },
  { value: "10s", label: "10 s averaging" },
  { value: "20s", label: "20 s averaging" },
  { value: "30s", label: "30 s averaging" },
  { value: "breath", label: "Breath-by-breath rolling (median, highest & lowest ignored)" },
];

export function AveragingStep() {
  const navigate = useNavigate();
  const rawRows = useSessionStore((s) => s.rawRows);
  const columnMapping = useSessionStore((s) => s.columnMapping);
  const gasUnit = useSessionStore((s) => s.gasUnit);
  const stageColumn = useSessionStore((s) => s.stageColumn);
  const stageMapping = useSessionStore((s) => s.stageMapping);
  const averaging = useSessionStore((s) => s.averaging);
  const setAveraging = useSessionStore((s) => s.setAveraging);
  const setRows = useSessionStore((s) => s.setRows);

  const [error, setError] = useState<string | null>(null);

  const missingRequired = !columnMapping.time || !columnMapping.load;

  const preview = useMemo(() => {
    if (rawRows.length === 0 || missingRequired) return null;
    const rows = buildCpetRows(rawRows, columnMapping, stageColumn, stageMapping, averaging, gasUnit);
    return { total: rows.length, stages: stageCounts(rows) };
  }, [rawRows, columnMapping, gasUnit, stageColumn, stageMapping, averaging, missingRequired]);

  if (rawRows.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No file uploaded yet</CardTitle>
          <CardDescription>Upload a data file first.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" render={<Link to="?step=1" />}>
            Go to upload
          </Button>
        </CardContent>
      </Card>
    );
  }

  const setMode = (mode: AveragingMode) => {
    setAveraging({ ...averaging, mode });
    setError(null);
  };

  const handleStart = () => {
    if (missingRequired) {
      setError("Map at least the time and load columns before analysis.");
      return;
    }
    const rows = buildCpetRows(rawRows, columnMapping, stageColumn, stageMapping, averaging, gasUnit);
    setRows(rows);
    navigate("/analyse?step=1");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Data averaging</CardTitle>
        <CardDescription>
          Choose how the uploaded breath-by-breath data is averaged before
          analysis. Rolling breath averaging takes the median of the window
          ignoring the highest and lowest value.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <RadioGroup
          value={averaging.mode}
          onValueChange={(v) => setMode(v as AveragingMode)}
          className="space-y-2"
        >
          {MODES.map((mode) => (
            <div key={mode.value} className="flex items-center gap-2">
              <RadioGroupItem value={mode.value} id={`mode-${mode.value}`} />
              <Label htmlFor={`mode-${mode.value}`}>{mode.label}</Label>
            </div>
          ))}
        </RadioGroup>
        {averaging.mode === "breath" && (
          <div className="space-y-1.5">
            <Label htmlFor="breath-window">Rolling window (breaths)</Label>
            <Select
              value={String(averaging.breathWindow)}
              onValueChange={(v) =>
                setAveraging({ ...averaging, breathWindow: Number(v) as 7 | 9 | 11 })
              }
            >
              <SelectTrigger id="breath-window" className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[7, 9, 11].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} breaths
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {preview && (
          <div className="rounded-lg border border-border p-3 text-sm">
            <div className="font-medium">Preview: {preview.total} rows after averaging</div>
            <div className="text-muted-foreground">
              {Object.entries(preview.stages)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" · ")}
            </div>
          </div>
        )}
        {missingRequired && (
          <p className="text-sm text-destructive">
            Map at least the <code>time</code> and <code>load</code> columns in the
            previous step before starting analysis.
          </p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div>
          <Button onClick={handleStart}>Apply averaging &amp; start analysis</Button>
        </div>
      </CardContent>
    </Card>
  );
}
