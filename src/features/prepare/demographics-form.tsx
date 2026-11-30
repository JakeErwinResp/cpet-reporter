import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSessionStore } from "@/store/use-session-store";
import type { Demographics, Sex } from "@/types/cpet";

const parseNumber = (raw: string): number | null => {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

export function DemographicsForm() {
  const navigate = useNavigate();
  const demographics = useSessionStore((s) => s.demographics);
  const setDemographics = useSessionStore((s) => s.setDemographics);

  const [age, setAge] = useState(demographics.age?.toString() ?? "");
  const [sex, setSex] = useState<Sex | null>(demographics.sex);
  const [heightCm, setHeightCm] = useState(demographics.heightCm?.toString() ?? "");
  const [weightKg, setWeightKg] = useState(demographics.weightKg?.toString() ?? "");
  const [fev1, setFev1] = useState(demographics.fev1?.toString() ?? "");
  const [fvc, setFvc] = useState(demographics.fvc?.toString() ?? "");
  const [currentSmoker, setCurrentSmoker] = useState(demographics.currentSmoker);
  const [betaBlockers, setBetaBlockers] = useState(demographics.betaBlockers);
  const [deconditioned, setDeconditioned] = useState(demographics.deconditioned);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const d: Demographics = {
      age: parseNumber(age),
      sex,
      heightCm: parseNumber(heightCm),
      weightKg: parseNumber(weightKg),
      fev1: parseNumber(fev1),
      fvc: parseNumber(fvc),
      currentSmoker,
      betaBlockers,
      deconditioned,
    };
    if (!d.age || !d.sex || !d.heightCm || !d.weightKg) {
      setError("Age, sex, height and weight are required to calculate reference values.");
      return;
    }
    setDemographics(d);
    navigate("?step=2");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Demographics</CardTitle>
        <CardDescription>
          Used to calculate SHIP reference values and a suggested testing protocol.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="age">Age (years)</Label>
            <Input id="age" type="number" min={0} max={120} step="any" value={age} onChange={(e) => setAge(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sex">Sex</Label>
            <Select value={sex ?? undefined} onValueChange={(v) => setSex(v as Sex)}>
              <SelectTrigger id="sex" className="w-full">
                <SelectValue placeholder="Select sex" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="height">Height (cm)</Label>
            <Input id="height" type="number" min={50} max={250} step="any" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="weight">Weight (kg)</Label>
            <Input id="weight" type="number" min={2} max={300} step="any" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="fev1">FEV1 (L, optional)</Label>
            <Input id="fev1" type="number" min={0} step="any" value={fev1} onChange={(e) => setFev1(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="fvc">FVC (L, optional)</Label>
            <Input id="fvc" type="number" min={0} step="any" value={fvc} onChange={(e) => setFvc(e.target.value)} />
          </div>
          <div className="flex items-center gap-2 pt-6">
            <Checkbox id="smoker" checked={currentSmoker} onCheckedChange={(c) => setCurrentSmoker(c === true)} />
            <Label htmlFor="smoker">Current smoker</Label>
          </div>
          <div className="flex items-center gap-2 pt-6">
            <Checkbox id="beta-blockers" checked={betaBlockers} onCheckedChange={(c) => setBetaBlockers(c === true)} />
            <Label htmlFor="beta-blockers">Beta blockers</Label>
          </div>
          <div className="flex items-center gap-2 pt-6 sm:col-span-2">
            <Checkbox id="deconditioned" checked={deconditioned} onCheckedChange={(c) => setDeconditioned(c === true)} />
            <Label htmlFor="deconditioned">Deconditioned (suggested protocol 20% lower)</Label>
          </div>
          {error && <p className="text-sm text-destructive sm:col-span-2">{error}</p>}
          <div className="sm:col-span-2">
            <Button type="submit">Save &amp; calculate reference values</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
