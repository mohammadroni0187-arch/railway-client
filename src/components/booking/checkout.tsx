"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CircleCheck,
  CreditCard,
  Info,
  LoaderCircle,
  Lock,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import {
  ApiError,
  AuthError,
  createPayment,
  fetchBooking,
  type Booking,
} from "@/lib/api";
import {
  fallbackBookingDisplay,
  loadBookingDisplay,
  type BookingDisplayData,
} from "@/lib/booking-display";
import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import BookingCountdown from "./booking-countdown";
import BookingExpired from "./booking-expired";
import BookingStateCard from "./booking-state-card";
import DemoNotice from "./demo-notice";
import PaymentSummary from "./payment-summary";

type Message = { kind: "error" | "info" | "success"; text: string } | null;
type LoadFailure =
  | { kind: "invalid" | "not-found" | "error"; message: string }
  | null;

/**
 * Mock-payment step (`/checkout?bookingId=...`).
 *
 * The server answers HTTP 201 for both outcomes, so success is decided from
 * `payment.status === "success"` (with a non-null ticketId) — never from the
 * HTTP status code. Nothing real is charged. An expired booking is shown only
 * when the backend reports it (GET status or a 410 from payment).
 */
export default function Checkout() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") ?? "";

  if (bookingId.trim() === "") return <MissingBookingLink />;

  // Remount per booking so nothing from a previous checkout leaks through.
  return <CheckoutFlow key={bookingId} bookingId={bookingId.trim()} />;
}

function CheckoutFlow({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { data: authSession, isPending: sessionPending } = authClient.useSession();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [display, setDisplay] = useState<BookingDisplayData | null>(null);
  const [loadFailure, setLoadFailure] = useState<LoadFailure>(null);
  const [loadNonce, setLoadNonce] = useState(0);
  const [paying, setPaying] = useState<"success" | "failure" | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const verifyRef = useRef(false);

  const loading = booking === null && loadFailure === null;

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

        // Display-only extras (schedule, coach label, seat numbers): the
        // booking itself stays usable if these public calls fail.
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
          setLoadFailure({
            kind: err.status === 404 ? "not-found" : "invalid",
            message: err.message,
          });
          return;
        }
        setLoadFailure({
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

  // --- verify expiry with the backend when the timer reaches zero --------
  const verifyStatus = useCallback(async () => {
    if (!booking || verifyRef.current) return;
    verifyRef.current = true;
    setVerifying(true);
    setMessage(null);

    try {
      const fresh = await fetchBooking(booking.id);
      setBooking(fresh);
    } catch (err: unknown) {
      if (err instanceof AuthError) {
        router.replace(returnHere());
        return;
      }
      setMessage({
        kind: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "Could not refresh this booking's status. Please try again.",
      });
    } finally {
      verifyRef.current = false;
      setVerifying(false);
    }
  }, [booking, router, returnHere]);

  async function handlePay(outcome: "success" | "failure") {
    if (!booking || paying || verifying) return;
    setPaying(outcome);
    setMessage(null);

    try {
      const result = await createPayment(booking.id, outcome);

      // Decide from the payment record, not the HTTP status (both outcomes
      // come back as 201).
      if (result.payment.status === "success" && result.payment.ticketId) {
        router.push(`/ticket/${encodeURIComponent(result.payment.ticketId)}`);
        return;
      }

      if (result.payment.status === "failed") {
        setMessage({
          kind: "info",
          text: "Simulated payment failed — no ticket was issued. You can try again.",
        });
        return;
      }

      setMessage({
        kind: "info",
        text: "The payment was recorded but no ticket was issued. Refresh the booking status before trying again.",
      });
    } catch (err: unknown) {
      if (err instanceof AuthError) {
        router.replace(returnHere());
        return;
      }

      if (err instanceof ApiError && err.status === 409) {
        // Already paid: re-read the booking and go to its demo ticket.
        try {
          const refreshed = await fetchBooking(booking.id);
          setBooking(refreshed);
          if (refreshed.ticketId) {
            router.push(`/ticket/${encodeURIComponent(refreshed.ticketId)}`);
            return;
          }
          if (refreshed.status === "expired") return;
        } catch (refreshErr: unknown) {
          if (refreshErr instanceof AuthError) {
            router.replace(returnHere());
            return;
          }
          // Fall through to the informational message below.
        }
        setMessage({ kind: "info", text: "This booking has already been paid." });
        return;
      }

      if (err instanceof ApiError && err.status === 410) {
        // The backend has declared this booking expired (the only 410 on
        // payment). Reflect that authoritative result, then refresh details.
        setBooking((previous) =>
          previous ? { ...previous, status: "expired" } : previous,
        );
        try {
          const refreshed = await fetchBooking(booking.id);
          setBooking(refreshed);
        } catch (refreshErr: unknown) {
          if (refreshErr instanceof AuthError) {
            router.replace(returnHere());
            return;
          }
          // Keep the authoritative 410 expired state if the refresh fails.
        }
        return;
      }

      setMessage({
        kind: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "The payment could not be processed. Please try again.",
      });
    } finally {
      setPaying(null);
    }
  }

  function handleRetryLoad() {
    setLoadFailure(null);
    setBooking(null);
    setDisplay(null);
    setMessage(null);
    setLoadNonce((nonce) => nonce + 1);
  }

  // --- render --------------------------------------------------------------
  if (loading) return <CheckoutSkeleton />;

  if (loadFailure && !booking) {
    const isError = loadFailure.kind === "error";
    const title =
      loadFailure.kind === "invalid"
        ? "Invalid checkout link"
        : loadFailure.kind === "not-found"
          ? "Booking not found"
          : "We couldn't load this booking";
    const description =
      loadFailure.kind === "invalid"
        ? "This checkout link is not valid. Check the address or open your booking details again."
        : loadFailure.kind === "not-found"
          ? "This booking could not be found. It may belong to another account, or the link may be incorrect."
          : loadFailure.message;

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
            onClick={handleRetryLoad}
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

  // Backend status is the source of truth: no payment controls when expired.
  if (booking.status === "expired") {
    return <BookingExpired booking={booking} display={view} />;
  }

  const paid = booking.paymentStatus === "paid";
  const busy = paying !== null || verifying;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <Link
          href={`/bookings/${encodeURIComponent(booking.id)}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/95 px-4 py-2 text-xs font-semibold text-navy-900 shadow-premium-sm outline-none backdrop-blur-sm transition-colors hover:border-teal-200 hover:text-teal-700 focus-visible:ring-2 focus-visible:ring-teal-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-cloud motion-reduce:transition-none"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to Booking Details
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-start">
        {/* left: summary + mock payment method */}
        <div className="space-y-5">
          <PaymentSummary
            display={view}
            status={booking.status}
            paymentStatus={booking.paymentStatus}
          />

          {paid ? (
            <section
              aria-labelledby="payment-complete-note-title"
              className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 shadow-premium sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
                >
                  <CircleCheck className="size-5" />
                </span>
                <div>
                  <h2
                    id="payment-complete-note-title"
                    className="text-lg font-bold tracking-tight text-navy-950"
                  >
                    No further payment needed
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    This booking is paid and no longer expires. Open your demo
                    ticket from the panel to view the issued seats.
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <section
              aria-labelledby="mock-method-title"
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-premium sm:p-6"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-700">
                Payment method
              </p>
              <h2
                id="mock-method-title"
                className="mt-1.5 text-xl font-bold tracking-tight text-navy-950"
              >
                Mock Payment
              </h2>

              <div className="mt-4 flex items-start gap-3 rounded-2xl border-2 border-teal-500/70 bg-teal-50/60 p-4 ring-2 ring-teal-500/10">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-teal-700 shadow-sm ring-1 ring-teal-100"
                >
                  <CreditCard className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-navy-950">
                    Simulated payment
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    Choose a successful or failed outcome in the payment panel.
                    No card details, wallet or real provider is involved.
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white"
                >
                  <CircleCheck className="size-3.5" />
                </span>
              </div>

              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-teal-600"
                  aria-hidden="true"
                />
                <span>
                  The demo backend records the attempt and decides whether a
                  ticket is issued. Nothing is charged.
                </span>
              </p>
            </section>
          )}
        </div>

        {/* right: countdown + payment actions */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <BookingCountdown
            expiresAt={booking.expiresAt}
            status={booking.status}
            paymentStatus={booking.paymentStatus}
            onElapsed={verifyStatus}
            checking={verifying}
            description="Complete your simulated payment before the booking window closes. The timer follows the server expiry time."
          />

          <section
            aria-labelledby="checkout-action-title"
            className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-premium sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-700">
                  {paid ? "Payment complete" : "Mock checkout"}
                </p>
                <h2
                  id="checkout-action-title"
                  className="mt-1.5 text-xl font-bold tracking-tight text-navy-950"
                >
                  {paid ? "Already Paid" : "Complete Payment"}
                </h2>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1",
                  paid
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                    : "bg-teal-50 text-teal-700 ring-teal-100",
                )}
              >
                {paid ? (
                  <CircleCheck className="size-5" />
                ) : (
                  <Lock className="size-5" />
                )}
              </span>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {paid
                ? "This booking is already paid — your demo ticket is ready."
                : "Choose the payment outcome you want to simulate. A successful payment issues your demo ticket; a failure lets you retry."}
            </p>

            {message ? (
              <div className="mt-4">
                <CheckoutAlert message={message} />
              </div>
            ) : null}

            {paid ? (
              booking.ticketId ? (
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
                <p className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-900">
                  Payment is recorded, but the ticket reference is not available
                  yet. Refresh this page in a moment.
                </p>
              )
            ) : (
              <>
                <div className="mt-5 space-y-3">
                  <Button
                    type="button"
                    variant="teal"
                    onClick={() => handlePay("success")}
                    disabled={busy || !booking}
                    aria-busy={paying === "success"}
                    className="h-12 w-full shadow-lg shadow-teal-600/20"
                  >
                    {paying === "success" ? (
                      <>
                        <LoaderCircle
                          className="animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        Processing…
                      </>
                    ) : (
                      <>
                        <ShieldCheck aria-hidden="true" />
                        Pay Now
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handlePay("failure")}
                    disabled={busy || !booking}
                    aria-busy={paying === "failure"}
                    className="h-12 w-full"
                  >
                    {paying === "failure" ? (
                      <>
                        <LoaderCircle
                          className="animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        Processing…
                      </>
                    ) : (
                      "Simulate Failed Payment"
                    )}
                  </Button>
                </div>

                <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
                  No real money is charged. A failed payment never extends the
                  booking window.
                </p>
              </>
            )}
          </section>
        </aside>
      </div>

      <DemoNotice>
        This checkout is simulated. No real payment is processed and no ticket is
        valid for travel.
      </DemoNotice>
    </div>
  );
}

function CheckoutAlert({ message }: { message: NonNullable<Message> }) {
  const Icon =
    message.kind === "error"
      ? AlertCircle
      : message.kind === "success"
        ? CircleCheck
        : Info;

  return (
    <p
      role={message.kind === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm font-medium",
        message.kind === "error"
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : message.kind === "success"
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-sky-200 bg-sky-50 text-sky-900",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message.text}</span>
    </p>
  );
}

/** Shown when /checkout is opened without a booking ID. */
function MissingBookingLink() {
  return (
    <BookingStateCard
      tone="neutral"
      icon={<Ticket className="size-5" />}
      title="No booking selected"
      description="This checkout link is missing a booking ID. Search for a train to create a new demo booking."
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
