import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BookingInformationRow = {
  label: string;
  value: ReactNode;
  /** Monospace + wrapping for long references such as booking IDs. */
  mono?: boolean;
  /** Span both columns on tablet/desktop. */
  wide?: boolean;
};

type BookingInformationProps = {
  title?: string;
  subtitle?: string;
  rows: BookingInformationRow[];
  className?: string;
  /** Optional id for the section heading (useful for aria-labelledby). */
  headingId?: string;
};

/** Key/value card for booking references, seats and timestamps. */
export default function BookingInformation({
  title = "Booking Information",
  subtitle,
  rows,
  className,
  headingId,
}: BookingInformationProps) {
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "rounded-3xl border border-slate-200/80 bg-white p-5 shadow-premium sm:p-6",
        className,
      )}
    >
      <div>
        <h2
          id={headingId}
          className="text-xl font-bold tracking-tight text-navy-950"
        >
          {title}
        </h2>
        {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
      </div>

      <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className={cn("min-w-0", row.wide && "sm:col-span-2")}
          >
            <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
              {row.label}
            </dt>
            <dd
              className={cn(
                "mt-1.5 text-sm font-semibold leading-relaxed text-navy-950",
                row.mono &&
                  "break-all font-mono text-xs font-semibold leading-relaxed text-slate-600",
              )}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
