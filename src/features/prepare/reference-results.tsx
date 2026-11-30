import { Fragment } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  buildReferenceTable,
  formatValue,
  isDemographicsComplete,
  suggestProtocol,
} from "@/lib/ship-reference";
import type { ReferenceRow } from "@/lib/ship-reference";
import { useSessionStore } from "@/store/use-session-store";

export function ReferenceResults() {
  const demographics = useSessionStore((s) => s.demographics);

  if (!isDemographicsComplete(demographics)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No demographics yet</CardTitle>
          <CardDescription>
            Enter demographics first to calculate reference values.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" render={<Link to="?step=1" />}>
            Go to demographics form
          </Button>
        </CardContent>
      </Card>
    );
  }

  const protocol = suggestProtocol(demographics);
  const rows = buildReferenceTable(demographics);

  let lastGroup: string | null = null;
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Suggested testing protocol</CardTitle>
          <CardDescription>
            Ramp work rate = predicted peak load ÷ 10, rounded to the nearest 5 W.
            {demographics.deconditioned && " Deconditioned: 20% lower."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-6 text-sm">
          <div>
            <div className="text-muted-foreground">Predicted peak load</div>
            <div className="text-lg font-semibold">
              {protocol.predictedPeakLoadW !== null ? `${formatValue(protocol.predictedPeakLoadW)} W` : "—"}
            </div>
          </div>
          <div>
            <div className="text-muted-foreground">Suggested ramp</div>
            <div className="text-lg font-semibold">
              {protocol.standardWPerMin !== null ? `${protocol.standardWPerMin} W/min` : "—"}
            </div>
          </div>
          {demographics.deconditioned && (
            <div>
              <div className="text-muted-foreground">Deconditioned ramp (−20%)</div>
              <div className="text-lg font-semibold">
                {protocol.deconditionedWPerMin !== null ? `${protocol.deconditionedWPerMin} W/min` : "—"}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reference values (SHIP)</CardTitle>
          <CardDescription>
            Predicted = 50th percentile, LLN = 5th, ULN = 95th. VO2 at VT1 is
            filled in after analysis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Parameter</TableHead>
                <TableHead className="text-right">Predicted</TableHead>
                <TableHead className="text-right">LLN</TableHead>
                <TableHead className="text-right">ULN</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const showGroup = row.group !== null && row.group !== lastGroup;
                lastGroup = row.group;
                return <ReferenceTableRow key={row.key} row={row} showGroup={showGroup} />;
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function ReferenceTableRow({ row, showGroup }: { row: ReferenceRow; showGroup: boolean }) {
  return (
    <Fragment>
      {showGroup && (
        <TableRow className="bg-muted/50">
          <TableCell colSpan={4} className="font-semibold">
            {row.group}
          </TableCell>
        </TableRow>
      )}
      <TableRow>
        <TableCell>{row.label}</TableCell>
        <TableCell className="text-right">{formatValue(row.predicted)}</TableCell>
        <TableCell className="text-right">{formatValue(row.lln)}</TableCell>
        <TableCell className="text-right">{formatValue(row.uln)}</TableCell>
      </TableRow>
    </Fragment>
  );
}
