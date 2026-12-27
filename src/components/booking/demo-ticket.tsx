"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  Info,
  Printer,
  Ticket as TicketIcon,
} from "lucide-react";
import {
  ApiError,
  AuthError,
  DEMO_NOTICE,
  fetchPayment,
  fetchTicket,
  type Payment,
  type Ticket,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Message = { kind: "error" | "info"; text: string } | null;

function formatWhen(iso: string): string {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? iso : parsed.toLocaleString();
}

/**
 * Demo ticket page (`/ticket/[ticketId]`).
 *
 * The ticket is VIEWED here and nowhere else: there is no PDF, QR code or
 * download — it is explicitly not valid for travel.
 */
export default function DemoTicket() {
  const params = useParams<{ ticketId: string }>();
  const ticketId = params.ticketId ?? "";

  if (ticketId === "") return <MissingTicketLink />;

  // Remount per ticket so no state from another ticket can leak through.
  return <TicketFlow key={ticketId} ticketId={ticketId} />;
}

function TicketFlow({ ticketId }: { ticketId: string }) {
  const router = useRouter();

  const { data: authSession, isPending: sessionPending } = authClient.useSession();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [message, setMessage] = useState<Message>(null);

  // Derived: loading until the ticket arrives or the load fails.
  const loading = ticket === null && message === null;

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

  // --- ticket + payment ----------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    fetchTicket(ticketId)
      .then(async (loaded) => {
        if (cancelled) return;
        setTicket(loaded);
        try {
          const paymentRecord = await fetchPayment(loaded.paymentId);
          if (!cancelled) setPayment(paymentRecord);
        } catch {
          // The ticket itself is enough; the payment line stays "unavailable".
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
              : "Could not load this demo ticket. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [ticketId, router, returnHere]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white">
              <TicketIcon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-navy-950 sm:text-xl">
                Your demo ticket
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500">
                View it here — nothing to download.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-600">
            {ticket?.notice ?? DEMO_NOTICE}
          </span>
        </div>

        {message && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {message.text}
          </p>
        )}

        {loading ? (
          <div className="mt-5 space-y-3" aria-hidden="true">
            <span className="block h-8 w-2/3 animate-pulse rounded-lg bg-slate-100" />
            <span className="block h-24 animate-pulse rounded-xl bg-slate-100" />
            <span className="block h-11 w-40 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : ticket ? (
          <>
            {/* ticket body */}
            <div className="mt-5 overflow-hidden rounded-2xl border-2 border-dashed border-navy-200 bg-navy-100/60">
              <div className="bg-navy-900 px-5 py-4 text-white sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-lg font-bold tracking-tight">
                    {ticket.trainName}
                  </p>
                  <span className="rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                    Demo ticket
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-white/60">
                  {ticket.journeyDate} · Coach {ticket.coachCode}
                </p>
              </div>

              <dl className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Seats
                  </dt>
                  <dd className="mt-1 text-base font-bold text-navy-950">
                    {ticket.seats
                      .map((seat) => seat.number)
                      .sort((a, b) => a - b)
                      .join(", ")}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Journey date
                  </dt>
                  <dd className="mt-1 text-base font-bold text-navy-950">
                    {ticket.journeyDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Issued
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-navy-900">
                    {formatWhen(ticket.issuedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Payment
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-navy-900">
                    {payment
                      ? `${payment.method} · ${payment.status}`
                      : "mock payment"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Reference
                  </dt>
                  <dd className="mt-1 break-all font-mono text-xs font-semibold text-slate-600">
                    {ticket.id}
                  </dd>
                </div>
              </dl>
            </div>

            {/* server notice, verbatim */}
            <p
              role="note"
              className="mt-4 flex items-start gap-2 rounded-xl border border-accent/25 bg-accent-soft px-4 py-3 text-[13px] leading-snug text-orange-900"
            >
              <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <span>
                <strong>{ticket.notice}</strong> This ticket exists only on this
                website — it cannot be downloaded, printed or used to travel.
              </span>
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-navy-900 outline-none transition-colors hover:border-navy-700/40 hover:bg-navy-100/50 focus-visible:ring-2 focus-visible:ring-navy-700/40"
              >
                Back to search
              </Link>
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Printer className="size-3.5" aria-hidden="true" />
                Printing and downloads are disabled on purpose — view the ticket
                here.
              </p>
            </div>
          </>
        ) : (
          <p className="mt-5 rounded-xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
            This demo ticket could not be found.
          </p>
        )}

        <p className="mt-6 text-center text-[11px] leading-relaxed text-slate-400">
          {DEMO_NOTICE}
        </p>
      </div>
    </div>
  );
}

/** Shown when /ticket/[ticketId] is opened without a ticket ID. */
function MissingTicketLink() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto size-6 text-red-600" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-bold text-navy-950">No ticket selected</h1>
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
