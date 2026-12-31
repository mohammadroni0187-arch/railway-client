import { ShieldCheck, Wallet } from "lucide-react";
import type { Booking } from "@/lib/api";
import type { BookingDisplayData } from "@/lib/booking-display";
import { cn } from "@/lib/utils";
import BookingStatusBadge from "./booking-status-badge";
import JourneySummary from "./journey-summary";

type PaymentSummaryProps = {
  display: BookingDisplayData;
  status: Booking["status"];
  paymentStatus: Booking["paymentStatus"];
  className?: string;
};

/**
 * Checkout summary: real journey data plus the simulated payment state.
 * No fare exists in the backend, so no price is invented — the charge is
 * explicitly shown as "No charge".
 */
export default function PaymentSummary({
  display,
  status,
  paymentStatus,
  className,
}: PaymentSummaryProps) {
  return (
    <section
      aria-labelledby="payment-summary-title"
      className={cn(
        "rounded-3xl border border-slate-200/80 bg-white p-5 shadow-premium sm:p-6",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-700">
            Checkout
          </p>
          <h2
            id="payment-summary-title"
            className="mt-1.5 text-xl font-bold tracking-tight text-navy-950"
          >
            Payment Summary
          </h2>
        </div>
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-100"
        >
          <Wallet className="size-5" />
        </span>
      </div>

      <div className="mt-5">
        <JourneySummary display={display} variant="compact" />
      </div>

      <dl className="mt-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-sm text-slate-500">Payment method</dt>
          <dd className="text-right">
            <span className="block text-sm font-semibold text-navy-950">
              Mock payment
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              Simulated — no card needed
            </span>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-sm text-slate-500">Payment status</dt>
          <dd>
            <BookingStatusBadge status={status} paymentStatus={paymentStatus} />
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-dashed border-slate-200 pt-4">
        <div>
          <p className="text-sm font-bold text-navy-950">Amount due</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Learning demo — no real charge
          </p>
        </div>
        <p className="shrink-0 text-right text-sm font-bold text-teal-700">
          No charge
        </p>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-teal-100 bg-teal-50/70 px-3.5 py-3 text-xs leading-relaxed text-teal-900">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
        <span>
          No card details are collected. This checkout only simulates a successful
          or failed payment outcome.
        </span>
      </div>
    </section>
  );
}
