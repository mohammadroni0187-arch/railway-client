import type { Metadata } from "next";
import { Suspense } from "react";
import BookingDetails from "@/components/booking/booking-details";
import BookingShell from "@/components/booking/booking-shell";

export const metadata: Metadata = {
  title: "Booking Details | RailBondhu (Demo)",
  description:
    "Review your demo train booking, check its server-confirmed payment window and continue to a simulated checkout.",
};

/** Static shell while the client resolves the dynamic segment (Cache Components). */
function BookingDetailsSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading booking details…</span>
      <div aria-hidden="true" className="space-y-5 sm:space-y-6">
        <div className="h-72 animate-pulse rounded-3xl border border-white/70 bg-white/80 shadow-premium motion-reduce:animate-none sm:h-64" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="h-64 animate-pulse rounded-3xl border border-white/70 bg-white/80 shadow-premium motion-reduce:animate-none" />
          <div className="space-y-5">
            <div className="h-44 animate-pulse rounded-3xl border border-white/70 bg-white/80 shadow-premium motion-reduce:animate-none" />
            <div className="h-56 animate-pulse rounded-3xl border border-white/70 bg-white/80 shadow-premium motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingDetailsPage() {
  return (
    <BookingShell
      hero={{
        eyebrow: "Step 2 of 3 · Booking details",
        title: "Booking Details",
        description:
          "Review your journey, check the payment window and continue to checkout when you are ready.",
        backHref: "/#search",
        backLabel: "Back to search",
      }}
      contentClassName="mx-auto w-full max-w-6xl px-4 sm:px-6"
    >
      <Suspense fallback={<BookingDetailsSkeleton />}>
        <BookingDetails />
      </Suspense>
    </BookingShell>
  );
}
