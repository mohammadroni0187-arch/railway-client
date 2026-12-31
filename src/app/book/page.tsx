import type { Metadata } from "next";
import { Suspense } from "react";
import BookingShell from "@/components/booking/booking-shell";
import SeatSelection from "@/components/booking/seat-selection";

export const metadata: Metadata = {
  title: "Choose your seats | Railway Booking (Demo)",
  description:
    "Pick a coach and seats for your simulated journey, hold them for 10 minutes and continue to a demo booking.",
};

/** Static shell while the client reads the query string (Cache Components). */
function BookingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8" aria-hidden="true">
      <div className="h-28 animate-pulse rounded-2xl bg-white/80 motion-reduce:animate-none" />
      <div className="mt-6 h-11 w-56 animate-pulse rounded-xl bg-white/80 motion-reduce:animate-none" />
      <div className="mt-6 h-72 animate-pulse rounded-2xl bg-white/80 motion-reduce:animate-none" />
    </div>
  );
}

export default function BookPage() {
  return (
    <BookingShell>
      <Suspense fallback={<BookingSkeleton />}>
        <SeatSelection />
      </Suspense>
    </BookingShell>
  );
}
