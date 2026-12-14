import { Check } from "lucide-react";
import { STAGES } from "@/lib/pricing";

export function StageTracker({ stage }: { stage: number }) {
  return (
    <ol className="grid gap-2 sm:grid-cols-5">
      {STAGES.map((label, i) => {
        const n = i + 1;
        const done = stage >= n;
        const current = stage + 1 === n;
        return (
          <li key={label} className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${done ? "border-success bg-success/10" : current ? "border-primary bg-secondary" : "border-border"}`}>
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-success text-primary-foreground" : current ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {done ? <Check className="h-4 w-4" /> : n}
            </span>
            <span className="min-w-0 font-medium">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
