import type { Metadata } from "next";
import { Suspense } from "react";
import BookingShell from "@/components/booking/booking-shell";
import Checkout from "@/components/booking/checkout";

export const metadata: Metadata = {
  title: "Secure Checkout | RailBondhu (Demo)",
  description:
    "Review your demo booking and run a simulated payment — success or failure, no real money involved.",
};

/** Static shell while the client reads the query string (Cache Components). */
function CheckoutSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading checkout…</span>
      <div aria-hidden="true" className="space-y-5 sm:space-y-6">
        <div className="h-5 w-40 animate-pulse rounded-md bg-white/80 motion-reduce:animate-none" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
          <div className="space-y-5">
            <div className="h-80 animate-pulse rounded-3xl border border-white/70 bg-white/80 shadow-premium motion-reduce:animate-none sm:h-72" />
            <div className="h-52 animate-pulse rounded-3xl border border-white/70 bg-white/80 shadow-premium motion-reduce:animate-none" />
          </div>
          <div className="space-y-5">
            <div className="h-44 animate-pulse rounded-3xl border border-white/70 bg-white/80 shadow-premium motion-reduce:animate-none" />
            <div className="h-72 animate-pulse rounded-3xl border border-white/70 bg-white/80 shadow-premium motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <BookingShell
      hero={{
        eyebrow: "Step 3 of 3 · Payment",
        title: "Secure Checkout",
        description:
          "Review your booking and run a simulated payment. No real money is ever charged.",
      }}
      contentClassName="mx-auto w-full max-w-5xl px-4 sm:px-6"
    >
      <Suspense fallback={<CheckoutSkeleton />}>
        <Checkout />
      </Suspense>
    </BookingShell>
  );
}
