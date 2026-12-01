import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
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
import { CANONICAL_COLUMNS } from "@/lib/cpet-constants";
import { CALC_OPTIONS, mappingCompleteness, suggestColumnMapping } from "@/lib/column-mapping";
import { detectGasUnit } from "@/lib/cpet-transform";
import { useSessionStore } from "@/store/use-session-store";
import type { GasUnit } from "@/types/cpet";

const NONE = "__none__";

export function ColumnMappingStep() {
  const rawHeaders = useSessionStore((s) => s.rawHeaders);
  const rawRows = useSessionStore((s) => s.rawRows);
  const columnMapping = useSessionStore((s) => s.columnMapping);
  const gasUnit = useSessionStore((s) => s.gasUnit);
  const setColumnMapping = useSessionStore((s) => s.setColumnMapping);
  const setGasUnit = useSessionStore((s) => s.setGasUnit);

  const detected = useMemo(
    () => detectGasUnit(rawRows, columnMapping),
    [rawRows, columnMapping],
  );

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

  const setMapping = (canonical: string, value: string) => {
    const next = { ...columnMapping };
    if (value === NONE) delete next[canonical];
    else next[canonical] = value;
    setColumnMapping(next);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Column mapping
          <Badge variant="secondary">{mappingCompleteness(columnMapping)}% mapped</Badge>
        </CardTitle>
        <CardDescription>
          Map each canonical column to an uploaded column, or calculate it from
          existing columns. Fuzzy suggestions were pre-filled from the headers.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setColumnMapping(suggestColumnMapping(rawHeaders))}
          >
            Re-run fuzzy auto-map
          </Button>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">
              Gas unit detected: <Badge variant="secondary">{detected}</Badge>
            </span>
            <Select
              value={gasUnit}
              onValueChange={(v) => setGasUnit(v as GasUnit)}
            >
              <SelectTrigger className="w-36" aria-label="Gas unit override">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">auto-detect</SelectItem>
                <SelectItem value="ml/min">ml/min</SelectItem>
                <SelectItem value="L/min">L/min</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Canonical column</TableHead>
              <TableHead>Uploaded column / calculation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CANONICAL_COLUMNS.map((canonical) => (
              <TableRow key={canonical}>
                <TableCell className="font-medium">{canonical}</TableCell>
                <TableCell>
                  <Select
                    value={columnMapping[canonical] ?? NONE}
                    onValueChange={(v) => setMapping(canonical, v as string)}
                  >
                    <SelectTrigger className="w-full max-w-md">
                      <SelectValue placeholder="Not mapped" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>— not mapped —</SelectItem>
                      {CALC_OPTIONS[canonical] && (
                        <SelectItem value={CALC_OPTIONS[canonical].token}>
                          {CALC_OPTIONS[canonical].label}
                        </SelectItem>
                      )}
                      {rawHeaders.map((header) => (
                        <SelectItem key={header} value={header}>
                          {header}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
