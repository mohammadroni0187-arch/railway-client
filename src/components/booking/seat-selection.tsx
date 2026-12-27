"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Info,
  LoaderCircle,
  Ticket,
  TrainFront,
} from "lucide-react";
import {
  ApiError,
  AuthError,
  DEMO_NOTICE,
  createBooking,
  createSeatHold,
  fetchCoachSeats,
  fetchSeatHold,
  fetchStations,
  fetchTrain,
  fetchTrainCoaches,
  type CoachSeat,
  type CoachSummary,
  type SeatHold,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import HoldCountdown from "./hold-countdown";
import SeatMap from "./seat-map";

type Message = { kind: "error" | "info" | "success"; text: string } | null;
type Counts = { available: number; held: number; booked: number };

/** sessionStorage key for a hold, scoped to this train + journey date. */
function holdStorageKey(trainId: string, date: string): string {
  return `railway:hold:${trainId}:${date}`;
}

/**
 * Seat-selection step of the booking flow (`/book`).
 *
 * Public data (train, coaches, date-aware seat map) loads without a session;
 * holding seats and turning a hold into a booking require the JWT. An
 * unauthenticated visitor is redirected to sign-in with a return URL.
 *
 * Only the holdId is ever written to sessionStorage (never the JWT), under a
 * key scoped to trainId + date, so a reload can resume the countdown.
 */
export default function SeatSelection() {
  const searchParams = useSearchParams();
  const trainId = searchParams.get("trainId") ?? "";
  const date = searchParams.get("date") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";

  if (trainId === "" || date === "") return <IncompleteBookingLink />;

  // Remount the flow whenever the train or the journey date changes, so no
  // selection, hold or message from another journey can leak through.
  return (
    <SeatFlow
      key={`${trainId}|${date}`}
      trainId={trainId}
      date={date}
      from={from}
      to={to}
    />
  );
}

type SeatFlowProps = { trainId: string; date: string; from: string; to: string };

function SeatFlow({ trainId, date, from, to }: SeatFlowProps) {
  const router = useRouter();

  const { data: authSession, isPending: sessionPending } = authClient.useSession();

  const [trainName, setTrainName] = useState<string | null>(null);
  const [stationNames, setStationNames] = useState<Record<string, string>>({});
  const [coaches, setCoaches] = useState<CoachSummary[] | null>(null);
  const [coachId, setCoachId] = useState<string | null>(null);
  const [seatMap, setSeatMap] = useState<{
    coachId: string;
    date: string;
    seats: CoachSeat[];
    counts: Counts | null;
  } | null>(null);

  // Derived: a map only counts for the coach + date it was fetched for, so
  // switching coaches shows the loading skeleton instead of stale seats.
  const mapMatches = seatMap !== null && seatMap.coachId === coachId && seatMap.date === date;
  const seats = mapMatches ? seatMap.seats : null;
  const counts = mapMatches ? seatMap.counts : null;
  const [selected, setSelected] = useState<string[]>([]);
  const [hold, setHold] = useState<SeatHold | null>(null);
  const [pending, setPending] = useState<"hold" | "booking" | null>(null);
  const [message, setMessage] = useState<Message>(null);

  const storageKey = holdStorageKey(trainId, date);

  const returnHere = useCallback(
    () =>
      `/signIn?returnTo=${encodeURIComponent(
        window.location.pathname + window.location.search,
      )}`,
    [],
  );

  // --- auth guard --------------------------------------------------------
  useEffect(() => {
    if (sessionPending || authSession) return;
    router.replace(returnHere());
  }, [sessionPending, authSession, router, returnHere]);

  // --- journey context + coach list --------------------------------------
  useEffect(() => {
    if (!trainId) return;
    let cancelled = false;

    Promise.all([fetchTrain(trainId), fetchTrainCoaches(trainId)])
      .then(([train, list]) => {
        if (cancelled) return;
        setTrainName(train.name);
        setCoaches(list);
        setCoachId((previous) => previous ?? list[0]?.id ?? null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setMessage({
          kind: "error",
          text:
            err instanceof ApiError
              ? err.message
              : "Could not load this train. Please try again.",
        });
      });

    // Station names are display-only: failure must not break the page.
    if (from || to) {
      fetchStations()
        .then((list) => {
          if (cancelled) return;
          setStationNames(
            Object.fromEntries(list.map((station) => [station.id, station.name])),
          );
        })
        .catch(() => undefined);
    }

    return () => {
      cancelled = true;
    };
  }, [trainId, from, to]);

  // --- seat map for the selected coach + journey date ---------------------
  async function refreshSeats() {
    if (!coachId || !date) return;
    try {
      const response = await fetchCoachSeats(coachId, date);
      setSeatMap({ coachId, date, seats: response.seats, counts: response.counts ?? null });
    } catch {
      // Keep the map already on screen; the next action reports its own error.
    }
  }

  useEffect(() => {
    if (!coachId || !date) return;
    let cancelled = false;

    fetchCoachSeats(coachId, date)
      .then((response) => {
        if (cancelled) return;
        setSeatMap({ coachId, date, seats: response.seats, counts: response.counts ?? null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setMessage({
          kind: "error",
          text:
            err instanceof ApiError
              ? err.message
              : "Could not load the seat map. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [coachId, date]);

  // --- resume a stored hold after a reload --------------------------------
  useEffect(() => {
    const stored = sessionStorage.getItem(storageKey);
    if (!stored) return;
    let cancelled = false;

    fetchSeatHold(stored)
      .then((restored) => {
        if (cancelled) return;
        if (restored.status === "active") {
          setHold(restored);
          setSelected(restored.seatIds);
          setCoachId(restored.coachId);
          setMessage({
            kind: "info",
            text: "Restored your seat hold — confirm it before the timer runs out.",
          });
        } else {
          sessionStorage.removeItem(storageKey);
          setMessage({
            kind: "info",
            text: "Your previous seat hold is no longer active. Please select the seats again.",
          });
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && (err.status === 404 || err.status === 410)) {
          sessionStorage.removeItem(storageKey);
          setMessage({
            kind: "info",
            text: "Your previous seat hold is no longer available. Please select the seats again.",
          });
        }
        // 401 and network errors keep the key: the auth guard handles sign-in
        // and the hold is retried on the next visit to this page.
      });

    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  // --- actions -------------------------------------------------------------
  function clearHold() {
    sessionStorage.removeItem(storageKey);
    setHold(null);
    setSelected([]);
  }

  function handleExpire() {
    clearHold();
    setMessage({
      kind: "info",
      text: "Your seat hold expired. Please select the seats again.",
    });
    void refreshSeats();
  }

  function toggleSeat(seatId: string) {
    if (hold || pending) return;
    setSelected((previous) =>
      previous.includes(seatId)
        ? previous.filter((id) => id !== seatId)
        : [...previous, seatId],
    );
    setMessage(null);
  }

  async function handleHold() {
    if (!coachId || selected.length === 0 || pending) return;
    setPending("hold");
    setMessage(null);

    try {
      const created = await createSeatHold(coachId, selected, date);
      setHold(created);
      sessionStorage.setItem(storageKey, created.id);
    } catch (err: unknown) {
      if (err instanceof AuthError) {
        router.replace(returnHere());
        return;
      }
      if (err instanceof ApiError && err.status === 409) {
        setMessage({
          kind: "error",
          text: "Some of those seats were just taken — the seat map has been refreshed.",
        });
        setSelected([]);
        await refreshSeats();
        return;
      }
      setMessage({
        kind: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "Could not hold these seats. Please try again.",
      });
    } finally {
      setPending(null);
    }
  }

  async function handleContinue() {
    if (!hold || pending) return;
    setPending("booking");
    setMessage(null);

    try {
      const booking = await createBooking(hold.id);
      clearHold();
      router.push(`/checkout?bookingId=${encodeURIComponent(booking.id)}`);
    } catch (err: unknown) {
      if (err instanceof AuthError) {
        router.replace(returnHere());
        return;
      }
      if (err instanceof ApiError && (err.status === 410 || err.status === 404)) {
        clearHold();
        setMessage({
          kind: "info",
          text: "Your seat hold has expired. Please select the seats again.",
        });
        await refreshSeats();
        return;
      }
      if (err instanceof ApiError && err.status === 409) {
        clearHold();
        setMessage({
          kind: "error",
          text: "Those seats were just booked by someone else. Please choose again.",
        });
        await refreshSeats();
        return;
      }
      setMessage({
        kind: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "Could not create the booking. Please try again.",
      });
    } finally {
      setPending(null);
    }
  }

  // --- render ---------------------------------------------------------------
  const stationLabel = (id: string) => (id ? stationNames[id] ?? id : "");
  const selectedSeats = seats?.filter((seat) => selected.includes(seat.id)) ?? [];
  const activeCoach = coaches?.find((coach) => coach.id === coachId) ?? null;
  const busy = pending !== null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* journey summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white">
              <TrainFront className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-navy-950 sm:text-xl">
                {trainName ?? (trainId ? "Loading train…" : "Unknown train")}
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500">
                {from || to
                  ? `${stationLabel(from)} → ${stationLabel(to)} · `
                  : ""}
                {date}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-600">
            {DEMO_NOTICE}
          </span>
        </div>
      </div>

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
            ) : (
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            )}
            <span>{message.text}</span>
          </p>
        )}
      </div>

      {/* coach picker — code + class only; the seat map is the availability */}
      <section className="mt-6">
        <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">
          Step 1 · Choose a coach
        </h2>
        {coaches === null ? (
          <div className="mt-3 flex gap-2" aria-hidden="true">
            <span className="h-11 w-32 animate-pulse rounded-xl bg-slate-100" />
            <span className="h-11 w-32 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : coaches.length === 0 ? (
          <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            This demo train has no coaches.
          </p>
        ) : (
          <div role="tablist" aria-label="Coaches" className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {coaches.map((coach) => {
              const active = coach.id === coachId;
              return (
                <button
                  key={coach.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  disabled={busy || hold !== null}
                  onClick={() => {
                    setCoachId(coach.id);
                    setSelected([]);
                    setMessage(null);
                  }}
                  className={cn(
                    "shrink-0 rounded-xl border-2 px-4 py-2.5 text-sm font-bold outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-not-allowed disabled:opacity-70 motion-reduce:transition-none",
                    active
                      ? "border-accent bg-navy-900 text-white shadow-md shadow-navy-900/25"
                      : "border-slate-200 bg-white text-navy-900 hover:border-accent hover:bg-accent-soft",
                  )}
                >
                  Coach {coach.code}
                  <span
                    className={cn(
                      "ml-2 text-[11px] font-semibold uppercase tracking-wide",
                      active ? "text-white/70" : "text-slate-400",
                    )}
                  >
                    {coach.classType}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* seat map */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">
              Step 2 · {hold ? "Your held seats" : "Pick your seats"}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-400">
              Availability for {date}
              {activeCoach ? ` · Coach ${activeCoach.code}` : ""}
            </p>
          </div>
          {counts && (
            <p className="text-xs font-semibold text-slate-500">
              <span className="text-navy-800">{counts.available}</span> available
              <span className="mx-1.5 text-slate-300">·</span>
              <span className="text-amber-600">{counts.held}</span> held
              <span className="mx-1.5 text-slate-300">·</span>
              <span className="text-slate-500">{counts.booked}</span> booked
            </p>
          )}
        </div>

        <div className="mt-4">
          {seats === null ? (
            <div
              className="grid grid-cols-4 gap-2 sm:grid-cols-6"
              aria-hidden="true"
            >
              {Array.from({ length: 8 }).map((_, index) => (
                <span
                  key={index}
                  className="aspect-square animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : (
            <SeatMap
              seats={seats}
              selected={hold ? hold.seatIds : selected}
              heldSeatIds={hold?.seatIds ?? []}
              disabled={busy || hold !== null}
              onToggle={toggleSeat}
            />
          )}
        </div>

        {/* selection summary + action */}
        <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            {hold ? (
              <>
                <p className="text-sm font-bold text-navy-950">
                  {hold.seatIds.length} seat
                  {hold.seatIds.length === 1 ? "" : "s"} held in Coach{" "}
                  {activeCoach?.code ?? "—"}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Seats{" "}
                  {hold.seatIds
                    .map((id) => seats?.find((seat) => seat.id === id)?.number ?? "?")
                    .join(", ")}{" "}
                  · confirm before the timer runs out
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-navy-950">
                  {selected.length === 0
                    ? "No seats selected yet"
                    : `${selected.length} seat${selected.length === 1 ? "" : "s"} selected`}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {selectedSeats.length > 0
                    ? `Seats ${selectedSeats.map((seat) => seat.number).join(", ")}${
                        activeCoach ? ` · Coach ${activeCoach.code}` : ""
                      }`
                    : "Choose one or more available seats to continue."}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-col items-stretch gap-3 sm:items-end">
            {hold ? (
              <>
                <HoldCountdown expiresAt={hold.expiresAt} onExpire={handleExpire} />
                <Button
                  type="button"
                  variant="accent"
                  onClick={handleContinue}
                  disabled={busy}
                  aria-busy={busy}
                  className="h-12 px-6 shadow-accent-glow"
                >
                  {pending === "booking" ? (
                    <>
                      <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                      Creating booking…
                    </>
                  ) : (
                    <>
                      <Ticket aria-hidden="true" />
                      Continue to payment
                      <ArrowRight aria-hidden="true" />
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="accent"
                onClick={handleHold}
                disabled={busy || selected.length === 0 || seats === null}
                aria-busy={busy}
                className="h-12 px-6 shadow-accent-glow"
              >
                {pending === "hold" ? (
                  <>
                    <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    Holding seats…
                  </>
                ) : (
                  "Hold seats for 10 minutes"
                )}
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* footer notice */}
      <p className="mt-8 text-center text-[11px] leading-relaxed text-slate-400">
        {DEMO_NOTICE} Seats are held in memory for this demo — no real payment
        is taken.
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
  );
}

/** Shown when /book is opened without a train ID or a journey date. */
function IncompleteBookingLink() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto size-6 text-red-600" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-bold text-navy-950">
          This booking link is incomplete
        </h1>
        <p className="mt-2 text-sm text-red-700">
          A train and a journey date are required.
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
