import type { ReactNode } from "react";
import { ArrowRight, Ticket, TrainFront } from "lucide-react";
import {
  formatJourneyDate,
  trainLabel,
  type BookingDisplayData,
} from "@/lib/booking-display";
import { cn } from "@/lib/utils";
import BookingTrainIllustration from "./booking-train-illustration";

type JourneySummaryProps = {
  display: BookingDisplayData;
  /** `full` includes the illustration panel; `compact` fits inside checkout. */
  variant?: "full" | "compact";
  badge?: ReactNode;
  className?: string;
};

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: string | null;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-bold leading-snug text-navy-950">
        {value}
      </dd>
      {hint ? (
        <dd className="mt-0.5 text-xs font-medium capitalize text-slate-500">{hint}</dd>
      ) : null}
    </div>
  );
}

/**
 * Journey summary built exclusively from backend booking fields plus public
 * train/station metadata. A missing schedule falls back to the real train ID
 * and never blocks the booking screen.
 */
export default function JourneySummary({
  display,
  variant = "full",
  badge,
  className,
}: JourneySummaryProps) {
  const hasRoute = Boolean(display.from && display.to);
  const train = trainLabel(display);
  const journeyDate = formatJourneyDate(display.journeyDate);
  const passengers = `${display.passengerCount} ${
    display.passengerCount === 1 ? "Passenger" : "Passengers"
  }`;
  const coachValue = display.coachCode ? `Coach ${display.coachCode}` : display.coachId;
  const trainSubline = hasRoute
    ? train
    : display.trainName
      ? `Train ${display.trainId}`
      : "Simulated demo train";

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 sm:p-5",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {hasRoute ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-bold leading-snug tracking-tight text-navy-950">
                <span className="break-words">{display.from}</span>
                <ArrowRight className="size-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span className="break-words">{display.to}</span>
              </p>
            ) : (
              <p className="break-words text-base font-bold leading-snug tracking-tight text-navy-950">
                {train}
              </p>
            )}
            <p className="mt-1 break-words text-sm font-medium text-slate-500">
              {trainSubline}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy-950 text-teal-300 shadow-md shadow-navy-950/20"
          >
            <TrainFront className="size-[18px]" />
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-200/70 pt-4 sm:grid-cols-3">
          <Stat label="Journey date" value={journeyDate} />
          <Stat label="Passengers" value={passengers} />
          <Stat
            label="Coach"
            value={coachValue}
            hint={display.coachClass}
          />
        </dl>
      </div>
    );
  }

  return (
    <section
      aria-label="Journey summary"
      className={cn(
        "overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-premium",
        className,
      )}
    >
      <div className="grid md:grid-cols-[280px_minmax(0,1fr)]">
        {/* illustration panel */}
        <div className="relative min-h-44 overflow-hidden bg-navy-950 md:min-h-full">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-navy-950 via-navy-900 to-teal-950"
          />
          <BookingTrainIllustration className="absolute inset-0 h-full w-full" />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy-950/80 to-transparent"
          />
          <span className="absolute bottom-4 left-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/85 backdrop-blur-sm">
            <Ticket className="size-3" aria-hidden="true" />
            Demo journey
          </span>
        </div>

        {/* details */}
        <div className="flex flex-col justify-between p-5 sm:p-6 lg:p-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-700">
                Your journey
              </p>
              {badge}
            </div>

            {hasRoute ? (
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="break-words text-2xl font-bold leading-tight tracking-tight text-navy-950 sm:text-[1.75rem]">
                  {display.from}
                </span>
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700 ring-1 ring-teal-100"
                >
                  <ArrowRight className="size-4" />
                </span>
                <span className="break-words text-2xl font-bold leading-tight tracking-tight text-navy-950 sm:text-[1.75rem]">
                  {display.to}
                </span>
              </div>
            ) : (
              <h2 className="mt-4 break-words text-2xl font-bold leading-tight tracking-tight text-navy-950 sm:text-[1.75rem]">
                {train}
              </h2>
            )}

            <p className="mt-2.5 flex items-start gap-2 text-sm font-medium text-slate-500">
              <TrainFront className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
              <span className="min-w-0 break-words">{trainSubline}</span>
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <Stat label="Journey date" value={journeyDate} />
            <Stat label="Passengers" value={passengers} />
            <Stat label="Coach" value={coachValue} hint={display.coachClass} />
          </dl>
        </div>
      </div>
    </section>
  );
}
