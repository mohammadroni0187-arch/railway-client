import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type BookingStateCardProps = {
  title: string;
  description: string;
  icon?: ReactNode;
  tone?: "neutral" | "error";
  role?: "status" | "alert";
  children?: ReactNode;
  className?: string;
};

/** Centered card for missing-link, not-found and load-error states. */
export default function BookingStateCard({
  title,
  description,
  icon,
  tone = "neutral",
  role = "status",
  children,
  className,
}: BookingStateCardProps) {
  return (
    <section
      role={role}
      className={cn(
        "mx-auto w-full max-w-2xl rounded-3xl border bg-white p-6 text-center shadow-premium sm:p-8",
        tone === "error" ? "border-rose-200/80" : "border-slate-200/80",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mx-auto flex size-12 items-center justify-center rounded-2xl ring-1",
          tone === "error"
            ? "bg-rose-50 text-rose-600 ring-rose-100"
            : "bg-teal-50 text-teal-700 ring-teal-100",
        )}
      >
        {icon ?? <AlertCircle className="size-5" />}
      </span>

      <h2 className="mt-4 text-xl font-bold tracking-tight text-navy-950 sm:text-2xl">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
        {description}
      </p>

      {children ? (
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          {children}
        </div>
      ) : null}
    </section>
  );
}
