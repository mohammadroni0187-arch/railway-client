import type { Metadata } from "next";
import { Suspense } from "react";
import BookingHeader from "@/components/booking/booking-header";
import DemoTicket from "@/components/booking/demo-ticket";

export const metadata: Metadata = {
  title: "Demo ticket | Railway Booking (Demo)",
  description:
    "View your simulated railway ticket on the website — not valid for travel, nothing to download.",
};

/** Static shell while the client resolves the dynamic segment (Cache Components). */
function TicketSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8" aria-hidden="true">
      <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
      <div className="mt-5 h-56 animate-pulse rounded-2xl bg-slate-100" />
    </div>
  );
}

export default function TicketPage() {
  return (
    <>
      <BookingHeader />
      <main className="flex-1 bg-white">
        <Suspense fallback={<TicketSkeleton />}>
          <DemoTicket />
        </Suspense>
      </main>
    </>
  );
}
