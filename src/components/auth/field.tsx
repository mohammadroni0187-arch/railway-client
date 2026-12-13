import { type ComponentType, type ReactNode } from "react";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldProps = {
  id: string;
  name: string;
  label: string;
  type: string;
  autoComplete: string;
  disabled: boolean;
  icon: ComponentType<{ className?: string }>;
  placeholder?: string;
  trailing?: ReactNode;
  error?: string;
  hint?: string;
  value?: string;
  onChange?: (value: string) => void;
  animate?: boolean;
};

/** Labelled input with a leading icon, optional trailing control and inline error. */
export function Field({
  id,
  name,
  label,
  type,
  autoComplete,
  disabled,
  icon: Icon,
  placeholder,
  trailing,
  error,
  hint,
  value,
  onChange,
  animate,
}: FieldProps) {
  const errorId = `${id}-error`;

  return (
    <div
      className={cn(
        "flex flex-col gap-1.5",
        animate && "animate-fade-up motion-reduce:animate-none",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>

      <div className="group relative">
        <Icon
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 transition-colors duration-200 motion-reduce:transition-none",
            error ? "text-red-400" : "text-slate-400 group-focus-within:text-navy-700",
          )}
        />
        <Input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          disabled={disabled}
          placeholder={placeholder}
          value={value}
          onChange={onChange ? (event) => onChange(event.target.value) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "pl-10",
            trailing ? "pr-11" : "",
            error &&
              "border-red-300 bg-red-50/50 hover:border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/15",
          )}
        />
        {trailing && (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
            {trailing}
          </div>
        )}
      </div>

      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Show / hide toggle that sits inside a password input. */
export function VisibilityToggle({
  shown,
  onToggle,
  disabled,
}: {
  shown: boolean;
  onToggle: () => void;
  disabled: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onToggle}
      disabled={disabled}
      aria-label={shown ? "Hide password" : "Show password"}
      aria-pressed={shown}
      className="text-slate-400 hover:bg-slate-100 hover:text-navy-900"
    >
      {shown ? <EyeOff /> : <Eye />}
    </Button>
  );
}

const strengthLabels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const strengthBars = [
  "bg-red-400",
  "bg-orange-400",
  "bg-amber-400",
  "bg-sky-500",
  "bg-emerald-500",
];
const strengthText = [
  "text-red-600",
  "text-orange-600",
  "text-amber-600",
  "text-sky-600",
  "text-emerald-600",
];

function scorePassword(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 4);
}

/** Four-segment strength meter shown while creating an account. */
export function PasswordStrength({ value }: { value: string }) {
  const score = value ? scorePassword(value) : 0;

  return (
    <div className="animate-fade-up motion-reduce:animate-none">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
              index < score ? strengthBars[score] : "bg-slate-200",
            )}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">
        Password strength:{" "}
        <span className={cn("font-semibold", value && strengthText[score])}>
          {value ? strengthLabels[score] : "—"}
        </span>
      </p>
    </div>
  );
}
