"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CircleCheck,
  Info,
  LoaderCircle,
  ShieldCheck,
  TrainFront,
  Wallet,
} from "lucide-react";
import {
  ApiError,
  AuthError,
  DEMO_NOTICE,
  createPayment,
  fetchBooking,
  fetchCoachSeats,
  fetchTrain,
  fetchTrainCoaches,
  type Booking,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Message = { kind: "error" | "info" | "success"; text: string } | null;

/**
 * Mock-payment step (`/checkout`).
 *
 * The server answers HTTP 201 for BOTH outcomes, so success is decided from
 * `payment.status === "success"` (with a non-null ticketId) — never from the
 * HTTP status code. Nothing real is charged.
 */
export default function Checkout() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") ?? "";

  if (bookingId === "") return <MissingBookingLink />;

  // Remount per booking so nothing from a previous checkout leaks through.
  return <CheckoutFlow key={bookingId} bookingId={bookingId} />;
}

function CheckoutFlow({ bookingId }: { bookingId: string }) {
  const router = useRouter();

  const { data: authSession, isPending: sessionPending } = authClient.useSession();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [trainName, setTrainName] = useState<string | null>(null);
  const [coachLabel, setCoachLabel] = useState<string | null>(null);
  const [seatNumbers, setSeatNumbers] = useState<Record<string, number>>({});
  const [paying, setPaying] = useState<"success" | "failure" | null>(null);
  const [message, setMessage] = useState<Message>(null);

  // Derived: still loading until the booking arrives or the load fails.
  const loading = booking === null && message === null;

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

  // --- booking + display context ------------------------------------------
  useEffect(() => {
    if (!bookingId) return;
    let cancelled = false;

    fetchBooking(bookingId)
      .then(async (loaded) => {
        if (cancelled) return;
        setBooking(loaded);

        // Display-only extras (train name, coach label, seat numbers): the
        // booking itself is already on screen if these fail.
        try {
          const [train, coaches, seatMap] = await Promise.all([
            fetchTrain(loaded.trainId),
            fetchTrainCoaches(loaded.trainId),
            fetchCoachSeats(loaded.coachId),
          ]);
          if (cancelled) return;

          setTrainName(train.name);
          const coach = coaches.find((item) => item.id === loaded.coachId);
          if (coach) setCoachLabel(`Coach ${coach.code} · ${coach.classType}`);
          setSeatNumbers(
            Object.fromEntries(seatMap.seats.map((seat) => [seat.id, seat.number])),
          );
        } catch {
          // Optional context only — keep the booking summary as it is.
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof AuthError) {
          router.replace(returnHere());
          return;
        }
        setMessage({
          kind: "error",
          text:
            err instanceof ApiError
              ? err.message
              : "Could not load this booking. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [bookingId, router, returnHere]);

  async function handlePay(outcome: "success" | "failure") {
    if (!booking || paying) return;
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

      setMessage({
        kind: "info",
        text:
          result.payment.status === "failed"
            ? "Simulated payment failed — no ticket was issued. You can try again."
            : "The payment was recorded but no ticket was issued.",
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
          if (refreshed.ticketId) {
            router.push(`/ticket/${encodeURIComponent(refreshed.ticketId)}`);
            return;
          }
        } catch {
          // fall through to the message below
        }
        setMessage({ kind: "info", text: "This booking has already been paid." });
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

  // --- render ----------------------------------------------------------------
  const paid = booking?.paymentStatus === "paid";
  const seatList =
    booking?.seatIds
      .map((id) => seatNumbers[id])
      .filter((n): n is number => typeof n === "number")
      .sort((a, b) => a - b) ?? [];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white">
              <TrainFront className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-navy-950 sm:text-xl">
                Confirm your demo booking
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500">
                {booking?.journeyDate ?? (loading ? "Loading booking…" : "")}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-600">
            {DEMO_NOTICE}
          </span>
        </div>

        {/* booking summary */}
        <dl className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Train
            </dt>
            <dd className="mt-1 text-sm font-bold text-navy-950">
              {trainName ?? booking?.trainId ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Coach &amp; seats
            </dt>
            <dd className="mt-1 text-sm font-bold text-navy-950">
              {coachLabel ?? booking?.coachId ?? "—"}
              {seatList.length > 0 ? ` · Seat ${seatList.join(", ")}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Journey date
            </dt>
            <dd className="mt-1 text-sm font-bold text-navy-950">
              {booking?.journeyDate ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Booking ID
            </dt>
            <dd className="mt-1 truncate font-mono text-xs font-semibold text-slate-600">
              {booking?.id ?? "—"}
            </dd>
          </div>
        </dl>

        {/* messages */}
        <div aria-live="polite" className="mt-4">
          {message && (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={cn(
                "flex items-start gap-2 rounded-xl border px-4 py-3 text-sm font-medium",
                message.kind === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-navy-200 bg-navy-100 text-navy-800",
              )}
            >
              {message.kind === "error" ? (
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : message.kind === "success" ? (
                <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : (
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{message.text}</span>
            </p>
          )}
        </div>

        {/* payment panel */}
        <section className="mt-5 rounded-2xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Wallet className="size-4 text-accent" aria-hidden="true" />
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">
              Step 3 · Simulated payment
            </h2>
          </div>

          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-slate-600">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-navy-700" aria-hidden="true" />
            No card details and no real money. Choose the outcome you want to
            see — a successful payment issues a demo ticket you can view on this
            website.
          </p>

          {loading ? (
            <div className="mt-4 flex gap-3" aria-hidden="true">
              <span className="h-11 flex-1 animate-pulse rounded-xl bg-slate-100" />
              <span className="h-11 flex-1 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : !booking ? null : paid ? (
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-emerald-700">
                This booking is already paid — your demo ticket is ready.
              </p>
              <Button
                type="button"
                variant="accent"
                disabled={paying !== null}
                onClick={() =>
                  booking?.ticketId &&
                  router.push(`/ticket/${encodeURIComponent(booking.ticketId)}`)
                }
                className="shadow-accent-glow"
              >
                View demo ticket
              </Button>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="accent"
                onClick={() => handlePay("success")}
                disabled={paying !== null || !booking}
                aria-busy={paying === "success"}
                className="h-12 flex-1 shadow-accent-glow"
              >
                {paying === "success" ? (
                  <>
                    <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    Processing…
                  </>
                ) : (
                  <>
                    <CircleCheck aria-hidden="true" />
                    Simulate successful payment
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handlePay("failure")}
                disabled={paying !== null || !booking}
                aria-busy={paying === "failure"}
                className="h-12 flex-1"
              >
                {paying === "failure" ? (
                  <>
                    <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    Processing…
                  </>
                ) : (
                  "Simulate failed payment"
                )}
              </Button>
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-[11px] leading-relaxed text-slate-400">
          {DEMO_NOTICE} No real payment is processed.
        </p>
        <p className="mt-3 text-center text-xs text-slate-400">
          <Link
            href="/"
            className="font-semibold text-navy-700 underline-offset-2 hover:text-accent hover:underline"
          >
            Back to search
          </Link>
        </p>
      </div>
    </div>
  );
}

/** Shown when /checkout is opened without a booking ID. */
function MissingBookingLink() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto size-6 text-red-600" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-bold text-navy-950">No booking selected</h1>
        <p className="mt-2 text-sm text-red-700">
          This checkout link is missing a booking ID.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-navy-900 px-5 text-sm font-semibold text-white shadow-md outline-none transition-colors hover:bg-navy-800 focus-visible:ring-2 focus-visible:ring-navy-700/40"
        >
          Back to search
        </Link>
      </div>
    </div>
  );
}
