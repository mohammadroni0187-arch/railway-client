"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CircleCheck,
  LoaderCircle,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { ApiError, AuthError, fetchBooking, type Booking } from "@/lib/api";
import {
  fallbackBookingDisplay,
  formatSeatAssignment,
  formatTimestamp,
  loadBookingDisplay,
  type BookingDisplayData,
} from "@/lib/booking-display";
import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import BookingCountdown from "./booking-countdown";
import BookingExpired from "./booking-expired";
import BookingInformation, {
  type BookingInformationRow,
} from "./booking-information";
import BookingStateCard from "./booking-state-card";
import BookingStatusBadge from "./booking-status-badge";
import DemoNotice from "./demo-notice";
import JourneySummary from "./journey-summary";

type LoadFailure =
  | { kind: "invalid" | "not-found" | "error"; message: string }
  | null;

/**
 * Booking Details screen (`/bookings/[bookingId]`).
 *
 * Authentication, ownership, status and expiry come from the protected
 * backend booking. The countdown is presentation only; when it reaches zero it
 * re-fetches the booking, and only a backend `status: "expired"` response
 * switches this screen to BookingExpired.
 */
export default function BookingDetails() {
  const params = useParams<{ bookingId: string }>();
  const bookingId = (params.bookingId ?? "").trim();

  if (bookingId === "") {
    return (
      <BookingStateCard
        tone="neutral"
        icon={<Ticket className="size-5" />}
        title="No booking selected"
        description="This link is missing a booking ID. Search for a train to create a new demo booking."
      >
        <Link
          href="/#search"
          className={cn(buttonVariants({ variant: "teal" }), "h-11 px-5")}
        >
          Search Trains Again
        </Link>
      </BookingStateCard>
    );
  }

  // Remount per booking so state from another booking cannot leak through.
  return <BookingDetailsFlow key={bookingId} bookingId={bookingId} />;
}

function BookingDetailsFlow({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { data: authSession, isPending: sessionPending } = authClient.useSession();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [display, setDisplay] = useState<BookingDisplayData | null>(null);
  const [failure, setFailure] = useState<LoadFailure>(null);
  const [loadNonce, setLoadNonce] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const verifyRef = useRef(false);

  const loading = booking === null && failure === null;

  const returnHere = useCallback(
    () =>
      `/signIn?returnTo=${encodeURIComponent(
        window.location.pathname + window.location.search,
      )}`,
    [],
  );

  // --- auth guard ----------------------------------------------------------
  useEffect(() => {
    if (sessionPending || authSession) return;
    router.replace(returnHere());
  }, [sessionPending, authSession, router, returnHere]);

  // --- booking + optional public display context --------------------------
  useEffect(() => {
    let cancelled = false;

    fetchBooking(bookingId)
      .then((loaded) => {
        if (cancelled) return;
        setBooking(loaded);
        setDisplay(fallbackBookingDisplay(loaded));

        // Display-only metadata (schedule, stations, coach, seat numbers):
        // a failure here must never hide the booking or its controls.
        loadBookingDisplay(loaded)
          .then((enriched) => {
            if (!cancelled) setDisplay(enriched);
          })
          .catch(() => undefined);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof AuthError) {
          router.replace(returnHere());
          return;
        }
        if (err instanceof ApiError && (err.status === 400 || err.status === 404)) {
          setFailure({
            kind: err.status === 404 ? "not-found" : "invalid",
            message: err.message,
          });
          return;
        }
        setFailure({
          kind: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "Could not load this booking. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
    // loadNonce intentionally re-runs the request when the user retries.
  }, [bookingId, router, returnHere, loadNonce]);

  // --- server verification when the presentation timer reaches zero ------
  const verifyStatus = useCallback(async () => {
    if (!booking || verifyRef.current) return;
    verifyRef.current = true;
    setVerifying(true);
    setNotice(null);

    try {
      const fresh = await fetchBooking(booking.id);
      setBooking(fresh);
    } catch (err: unknown) {
      if (err instanceof AuthError) {
        router.replace(returnHere());
        return;
      }
      setNotice(
        err instanceof ApiError
          ? err.message
          : "Could not refresh this booking's status. Please try again.",
      );
    } finally {
      verifyRef.current = false;
      setVerifying(false);
    }
  }, [booking, router, returnHere]);

  function handleRetry() {
    setFailure(null);
    setBooking(null);
    setDisplay(null);
    setNotice(null);
    setLoadNonce((nonce) => nonce + 1);
  }

  // --- render --------------------------------------------------------------
  if (loading) return <DetailsSkeleton />;

  if (failure && !booking) {
    const isError = failure.kind === "error";
    const title =
      failure.kind === "invalid"
        ? "Invalid booking link"
        : failure.kind === "not-found"
          ? "Booking not found"
          : "We couldn't load this booking";
    const description =
      failure.kind === "invalid"
        ? "This booking link is not valid. Check the address or search for a train to create a new booking."
        : failure.kind === "not-found"
          ? "This booking could not be found. It may belong to another account, or the link may be incorrect."
          : failure.message;

    return (
      <BookingStateCard
        tone={isError ? "error" : "neutral"}
        role={isError ? "alert" : "status"}
        icon={<Ticket className="size-5" />}
        title={title}
        description={description}
      >
        {isError ? (
          <Button
            type="button"
            variant="teal"
            onClick={handleRetry}
            className="h-11 px-5"
          >
            Try Again
          </Button>
        ) : null}
        <Link
          href="/#search"
          className={cn(buttonVariants({ variant: "outline" }), "h-11 px-5")}
        >
          Search Trains Again
        </Link>
      </BookingStateCard>
    );
  }

  if (!booking) return null;

  const view = display ?? fallbackBookingDisplay(booking);

  // Backend is the single source of truth for the expired state.
  if (booking.status === "expired") {
    return <BookingExpired booking={booking} display={view} />;
  }

  const paid = booking.paymentStatus === "paid";
  const rows: BookingInformationRow[] = [
    { label: "Booking ID", value: booking.id, mono: true, wide: true },
    { label: "Coach & seats", value: formatSeatAssignment(view) },
    { label: "Created at", value: formatTimestamp(booking.createdAt) },
    ...(!paid && booking.expiresAt
      ? [
          {
            label: "Payment deadline",
            value: formatTimestamp(booking.expiresAt),
          },
        ]
      : []),
    ...(booking.ticketId
      ? [
          {
            label: "Ticket reference",
            value: booking.ticketId,
            mono: true,
            wide: true,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <JourneySummary
        display={view}
        badge={
          <BookingStatusBadge
            status={booking.status}
            paymentStatus={booking.paymentStatus}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-5">
          <BookingInformation
            headingId="booking-information-title"
            subtitle="Details are read directly from your server booking."
            rows={rows}
          />

          {notice ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </p>
          ) : null}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          {paid ? (
            <PaidCard booking={booking} />
          ) : (
            <>
              <BookingCountdown
                expiresAt={booking.expiresAt}
                status={booking.status}
                paymentStatus={booking.paymentStatus}
                onElapsed={verifyStatus}
                checking={verifying}
                description="Complete the mock payment before the timer runs out to keep these seats. The server confirms the final status."
              />

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-premium sm:p-6">
                <h2 className="text-lg font-bold tracking-tight text-navy-950">
                  Ready for checkout?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Continue to the secure demo checkout to complete your mock
                  payment. No card details or real money are needed.
                </p>

                {verifying ? (
                  <button
                    type="button"
                    disabled
                    className={cn(
                      buttonVariants({ variant: "teal" }),
                      "mt-5 h-12 w-full shadow-lg shadow-teal-600/20 disabled:cursor-wait",
                    )}
                  >
                    <LoaderCircle
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Checking status…
                  </button>
                ) : (
                  <Link
                    href={`/checkout?bookingId=${encodeURIComponent(booking.id)}`}
                    className={cn(
                      buttonVariants({ variant: "teal" }),
                      "mt-5 h-12 w-full shadow-lg shadow-teal-600/20",
                    )}
                  >
                    Continue to Payment
                    <ArrowRight aria-hidden="true" />
                  </Link>
                )}

                <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                  <ShieldCheck
                    className="mt-0.5 size-3.5 shrink-0 text-teal-600"
                    aria-hidden="true"
                  />
                  <span>
                    Booking status is always confirmed by the server before
                    payment.
                  </span>
                </p>
              </div>
            </>
          )}
        </aside>
      </div>

      <DemoNotice>
        This is a simulated booking. Nothing here is valid for travel.
      </DemoNotice>
    </div>
  );
}

function PaidCard({ booking }: { booking: Booking }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 shadow-premium sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-emerald-300/20 blur-2xl"
      />
      <div className="relative">
        <span
          aria-hidden="true"
          className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
        >
          <CircleCheck className="size-5" />
        </span>
        <h2 className="mt-4 text-xl font-bold tracking-tight text-navy-950">
          Payment complete
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          This booking is paid and no longer expires. Your demo ticket is ready
          to view on this website.
        </p>

        {booking.ticketId ? (
          <Link
            href={`/ticket/${encodeURIComponent(booking.ticketId)}`}
            className={cn(
              buttonVariants({ variant: "teal" }),
              "mt-5 h-12 w-full shadow-lg shadow-teal-600/20",
            )}
          >
            <Ticket aria-hidden="true" />
            View Demo Ticket
          </Link>
        ) : (
          <p className="mt-5 rounded-2xl border border-emerald-200 bg-white/70 px-4 py-3 text-xs leading-relaxed text-emerald-900">
            Payment is recorded, but the ticket reference is not available yet.
            Refresh this page in a moment.
          </p>
        )}
      </div>
    </section>
  );
}

function DetailsSkeleton() {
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
