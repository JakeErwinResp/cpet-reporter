import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { STAGES, REQUIRED_STAGE_ID } from "@/lib/cpet-constants";
import { detectStageLabels } from "@/lib/cpet-transform";
import { useSessionStore } from "@/store/use-session-store";

const NONE = "__none__";
const NO_STAGE_COLUMN = "__no_stage_column__";
const IGNORE = 0;

export function StageMappingStep() {
  const rawHeaders = useSessionStore((s) => s.rawHeaders);
  const rawRows = useSessionStore((s) => s.rawRows);
  const stageColumn = useSessionStore((s) => s.stageColumn);
  const stageMapping = useSessionStore((s) => s.stageMapping);
  const setStageColumn = useSessionStore((s) => s.setStageColumn);
  const setStageMapping = useSessionStore((s) => s.setStageMapping);

  if (rawHeaders.length === 0) {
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

  const labels = detectStageLabels(rawRows, stageColumn);
  const loadMapped = Object.values(stageMapping).includes(REQUIRED_STAGE_ID);
  const showLoadError = stageColumn !== null && labels.length > 0 && !loadMapped;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stage mapping</CardTitle>
        <CardDescription>
          Many devices mark stages with a single labelled row followed by blank
          rows. Pick the column that holds those labels, then map each label to a
          standard stage. Load (3) is required. Without a stage column, all rows
          are treated as Load.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <span className="text-sm font-medium">Stage label column</span>
          <Select
            value={stageColumn ?? NO_STAGE_COLUMN}
            onValueChange={(v) =>
              setStageColumn(v === NO_STAGE_COLUMN ? null : (v as string))
            }
          >
            <SelectTrigger className="w-full max-w-md">
              <SelectValue placeholder="No stage column (all rows = Load)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_STAGE_COLUMN}>No stage column (all rows = Load)</SelectItem>
              {rawHeaders.map((header) => (
                <SelectItem key={header} value={header}>
                  {header}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {stageColumn !== null && labels.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No labels found in “{stageColumn}” — all rows will be treated as Load.
          </p>
        )}
        {labels.length > 0 && (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Detected label</TableHead>
                  <TableHead>Maps to stage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {labels.map((label) => (
                  <TableRow key={label}>
                    <TableCell className="font-medium">{label}</TableCell>
                    <TableCell>
                      <Select
                        value={
                          stageMapping[label] !== undefined
                            ? String(stageMapping[label])
                            : NONE
                        }
                        onValueChange={(v) =>
                          setStageMapping({ ...stageMapping, [label]: Number(v) })
                        }
                      >
                        <SelectTrigger className="w-full max-w-xs">
                          <SelectValue placeholder="Not mapped" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NONE}>— not mapped —</SelectItem>
                          {STAGES.map((stage) => (
                            <SelectItem key={stage.id} value={String(stage.id)}>
                              {stage.id} · {stage.label}
                            </SelectItem>
                          ))}
                          <SelectItem value={String(IGNORE)}>ignore</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {showLoadError && (
              <p className="text-sm text-destructive">
                At least one label must map to Load (3).
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
