"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentType, type FormEvent, type SVGProps } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  TrainFront,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  fetchStations,
  searchTrains,
  type Station,
  type TrainResult,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

type FieldShellProps = {
  id: string;
  label: string;
  icon: IconComponent;
  disabled?: boolean;
  children: React.ReactNode;
};

/** Label + icon affordance shared by every control in the search bar. */
function FieldShell({ id, label, icon: Icon, disabled, children }: FieldShellProps) {
  return (
    <label htmlFor={id} className={cn("block", disabled && "opacity-70")}>
      <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
        <Icon className="size-3.5 text-accent" aria-hidden="true" />
        {label}
      </span>
      {children}
    </label>
  );
}

const controlClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white text-sm font-semibold text-navy-950 outline-none transition-all duration-200 hover:border-navy-200 focus:border-accent focus:ring-4 focus:ring-accent/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 motion-reduce:transition-none";

/** Local date as `YYYY-MM-DD`, matching the API contract. */
function formatDate(value: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

/**
 * Functional train search: loads the station list from the Express API, then
 * queries `/api/v1/trains` for the chosen segment and renders the results.
 */
export default function TrainSearch() {
  const [stations, setStations] = useState<Station[] | null>(null);
  const [stationsError, setStationsError] = useState<string | null>(null);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // Seeded by the bootstrap effect below. They start empty because reading
  // `new Date()` during render would make the static prerender unstable.
  const [today, setToday] = useState("");
  const [date, setDate] = useState("");

  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<TrainResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Session is only used to decide where "Book" points: signed-out visitors
  // go to sign-in with a return URL, everyone else straight to the seat map.
  const { data: authSession, isPending: sessionPending } = authClient.useSession();

  // Load the station list and seed the search defaults once on mount.
  useEffect(() => {
    let cancelled = false;

    fetchStations()
      .then((list) => {
        if (cancelled) return;

        // Date bounds are computed here — inside an async callback that only
        // runs in the browser — rather than during render.
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        setStations(list);
        setFrom((prev) => prev || list[0]?.id || "");
        setTo((prev) => prev || list[1]?.id || "");
        setToday((prev) => prev || formatDate(now));
        setDate((prev) => prev || formatDate(tomorrow));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setStations([]);
        setStationsError(
          err instanceof ApiError ? err.message : "Could not load stations.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loading = stations === null;
  const stationsReady = !!stations && stations.length > 0;
  const ready = stationsReady && !!from && !!to && !!date;

  const stationName = (id: string) =>
    stations?.find((station) => station.id === id)?.name ?? id;

  function swap() {
    setFrom(to);
    setTo(from);
    setError(null);
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!from || !to || !date) {
      setError("Choose an origin, a destination and a journey date.");
      return;
    }
    if (from === to) {
      setError("Origin and destination must be different.");
      return;
    }

    setSearching(true);
    setError(null);
    setResults(null);

    try {
      const trains = await searchTrains(from, to, date);
      setResults(trains);
      setHasSearched(true);
    } catch (err: unknown) {
      setError(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setSearching(false);
    }
  }

  return (
    <section
      id="search"
      className="relative z-20 -mt-32 scroll-mt-24 px-4 sm:px-6 lg:-mt-40 lg:px-8"
    >
      <div className="mx-auto max-w-6xl rounded-[1.75rem] border border-white/60 bg-white p-5 shadow-card sm:p-6 lg:p-7">
        {/* --- header ------------------------------------------------- */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white shadow-md shadow-navy-900/25">
              <Search className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight text-navy-950 sm:text-lg">
                Find your train
              </h2>
              <p className="text-xs text-slate-500">
                {loading
                  ? "Loading stations…"
                  : stationsReady
                    ? `${stations.length} stations · simulated schedules`
                    : "Station list unavailable"}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-600">
            Demo data
          </span>
        </div>

        {/* --- service outage ------------------------------------------ */}
        {stationsError && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {stationsError} Start the booking service to search for trains.
          </p>
        )}

        {/* --- form ---------------------------------------------------- */}
        <form onSubmit={handleSearch} className="mt-5 flex flex-col gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr_1fr_auto] lg:items-end">
          {/* origin, swap and destination collapse into one column on small screens */}
          <div className="flex flex-col gap-3 lg:contents">
            <FieldShell id="search-from" label="From" icon={MapPin} disabled={loading}>
              <span className="relative block">
                <select
                  id="search-from"
                  value={from}
                  onChange={(event) => {
                    setFrom(event.target.value);
                    setError(null);
                  }}
                  disabled={loading || !stationsReady}
                  className={cn(controlClass, "peer appearance-none pl-10 pr-9")}
                >
                  {!stationsReady && <option value="">Select station</option>}
                  {stations?.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.name}
                    </option>
                  ))}
                </select>
                <MapPin
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 peer-focus:text-accent"
                  aria-hidden="true"
                />
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400 peer-focus:text-accent"
                  aria-hidden="true"
                />
              </span>
            </FieldShell>

            <button
              type="button"
              onClick={swap}
              disabled={loading || !stationsReady}
              aria-label="Swap origin and destination"
              title="Swap origin and destination"
              className="group flex size-11 shrink-0 items-center justify-center self-center rounded-xl border border-slate-200 bg-white text-slate-500 outline-none transition-all duration-200 hover:border-accent hover:bg-accent-soft hover:text-accent-600 focus-visible:ring-4 focus-visible:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-50 lg:self-end motion-reduce:transition-none"
            >
              <ArrowLeftRight className="size-4 transition-transform duration-300 group-hover:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
            </button>

            <FieldShell id="search-to" label="To" icon={MapPin} disabled={loading}>
              <span className="relative block">
                <select
                  id="search-to"
                  value={to}
                  onChange={(event) => {
                    setTo(event.target.value);
                    setError(null);
                  }}
                  disabled={loading || !stationsReady}
                  className={cn(controlClass, "peer appearance-none pl-10 pr-9")}
                >
                  {!stationsReady && <option value="">Select station</option>}
                  {stations?.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.name}
                    </option>
                  ))}
                </select>
                <MapPin
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 peer-focus:text-accent"
                  aria-hidden="true"
                />
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400 peer-focus:text-accent"
                  aria-hidden="true"
                />
              </span>
            </FieldShell>
          </div>

          <FieldShell id="search-date" label="Journey date" icon={Calendar} disabled={loading}>
            <span className="relative block">
              <input
                id="search-date"
                type="date"
                min={today}
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  setError(null);
                }}
                disabled={loading}
                className={cn(controlClass, "pl-10 pr-3")}
              />
              <Calendar
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </span>
          </FieldShell>

          <Button
            type="submit"
            variant="accent"
            disabled={searching || loading || !ready}
            className="h-12 w-full px-6 shadow-accent-glow lg:w-auto"
          >
            {searching ? (
              <>
                <span
                  className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Searching…
              </>
            ) : (
              <>
                <Search aria-hidden="true" />
                Search Trains
              </>
            )}
          </Button>
        </form>

        {/* --- inline validation ---------------------------------------- */}
        {error && (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 text-sm font-medium text-red-600"
          >
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        {/* --- results --------------------------------------------------- */}
        {hasSearched && !searching && !error && results && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-bold text-navy-950">
                {results.length === 0
                  ? "No trains on this route"
                  : `${results.length} train${results.length === 1 ? "" : "s"} found`}
              </p>
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Clock className="size-3.5" aria-hidden="true" />
                {stationName(from)} → {stationName(to)} · {date}
              </p>
            </div>

            {results.length === 0 ? (
              <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3.5 text-sm text-slate-600">
                This demo dataset has no service for that segment — try a
                different pair of stations.
              </p>
            ) : (
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {results.map((train) => {
                  // Signed-out visitors are sent to sign-in with a return
                  // URL; everyone else goes straight to the seat map.
                  const returnTo = `/book?trainId=${train.id}&date=${date}&from=${from}&to=${to}`;
                  const signedOut = !sessionPending && !authSession;
                  const bookHref = signedOut
                    ? `/signIn?returnTo=${encodeURIComponent(returnTo)}`
                    : returnTo;

                  return (
                    <li
                      key={train.id}
                      className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 transition-all duration-200 hover:border-accent/40 hover:bg-white hover:shadow-soft motion-reduce:transition-none"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white">
                        <TrainFront className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-navy-950">
                          {train.name}
                        </p>
                        <p className="mt-1 flex items-center gap-2 text-xs font-medium">
                          <span className="font-bold text-navy-700">
                            {train.departure ?? "—"}
                          </span>
                          <span className="h-px w-5 bg-slate-300" aria-hidden="true" />
                          <span className="font-bold text-accent-600">
                            {train.arrival ?? "—"}
                          </span>
                          <span className="text-slate-400">arrival</span>
                        </p>
                      </div>
                      <Link
                        href={bookHref}
                        className="flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-navy-700 outline-none transition-colors duration-200 hover:bg-navy-900 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 motion-reduce:transition-none"
                      >
                        Book
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* --- disclaimer ------------------------------------------------ */}
        <p className="mt-5 text-center text-[11px] leading-relaxed text-slate-400 sm:text-left">
          Simulated demonstration data — schedules and tickets are not
          valid for travel.
        </p>
      </div>
    </section>
  );
}
