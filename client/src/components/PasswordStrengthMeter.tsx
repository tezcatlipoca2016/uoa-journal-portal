import { CheckCircle2, Circle } from "lucide-react";
import { evaluatePassword } from "@shared/passwordPolicy";

const strengthStyles = [
  "bg-muted",
  "bg-red-500",
  "bg-orange-500",
  "bg-amber-500",
  "bg-emerald-500",
  "bg-emerald-600",
];

const labelStyles = [
  "text-muted-foreground",
  "text-red-600",
  "text-orange-600",
  "text-amber-700",
  "text-emerald-700",
  "text-emerald-700",
];

export function PasswordStrengthMeter({ password }: { password: string }) {
  const strength = evaluatePassword(password);

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-3" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-foreground">Password strength</span>
        <span className={`text-xs font-semibold ${labelStyles[strength.score]}`}>{password ? strength.label : "Choose a password"}</span>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full ${password && index < strength.score ? strengthStyles[strength.score] : "bg-muted"}`}
          />
        ))}
      </div>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {strength.requirements.map((requirement) => (
          <li key={requirement.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {requirement.met ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" /> : <Circle className="h-3.5 w-3.5 shrink-0" />}
            <span className={requirement.met ? "text-foreground" : undefined}>{requirement.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
