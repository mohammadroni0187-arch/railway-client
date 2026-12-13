import { TrainFront } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "navy" | "accent" | "light";

const tileStyles: Record<Variant, string> = {
  navy: "bg-gradient-to-br from-navy-700 via-navy-900 to-navy-950 text-white shadow-lg shadow-navy-900/30 ring-1 ring-white/10",
  accent:
    "bg-gradient-to-br from-accent-400 via-accent to-accent-600 text-white shadow-lg shadow-accent/40 ring-1 ring-white/20",
  light:
    "bg-white text-navy-900 shadow-lg shadow-navy-900/15 ring-1 ring-slate-900/5",
};

type BrandMarkProps = {
  variant?: Variant;
  className?: string;
  iconClassName?: string;
};

/** Rounded railway logo tile. Decorative — the adjacent text carries the name. */
export function BrandMark({
  variant = "navy",
  className,
  iconClassName,
}: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-2xl",
        tileStyles[variant],
        className,
      )}
    >
      <TrainFront className={cn("size-5", iconClassName)} />
    </span>
  );
}
