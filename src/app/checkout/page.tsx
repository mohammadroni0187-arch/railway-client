import type { Metadata } from "next";
import { Suspense } from "react";
import BookingHeader from "@/components/booking/booking-header";
import Checkout from "@/components/booking/checkout";

export const metadata: Metadata = {
  title: "Checkout | Railway Booking (Demo)",
  description:
    "Review your demo booking and run a simulated payment — success or failure, no real money involved.",
};

/** Static shell while the client reads the query string (Cache Components). */
function CheckoutSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8" aria-hidden="true">
      <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      <div className="mt-5 h-32 animate-pulse rounded-2xl bg-slate-100" />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <>
      <BookingHeader />
      <main className="flex-1 bg-white">
        <Suspense fallback={<CheckoutSkeleton />}>
          <Checkout />
        </Suspense>
      </main>
    </>
  );
}
