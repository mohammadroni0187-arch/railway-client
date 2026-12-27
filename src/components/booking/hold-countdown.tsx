"use client";

import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

type HoldCountdownProps = {
  /** ISO timestamp the hold expires at (server clock, but we count locally). */
  expiresAt: string;
  /** Fired exactly once when the countdown reaches zero. */
  onExpire: () => void;
};

function format(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Live hold countdown driven by `expiresAt`.
 *
 * The value is computed inside an effect (never during render) so the first
 * paint is stable for prerendering and the React Compiler stays happy. Under
 * a minute left the pill turns orange; at zero `onExpire` runs once, which is
 * what restarts the seat selection.
 */
export default function HoldCountdown({ expiresAt, onExpire }: HoldCountdownProps) {
  const [seconds, setSeconds] = useState<number | null>(null);
  const expireRef = useRef(onExpire);

  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const end = Date.parse(expiresAt);
    let fired = false;

    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (left <= 0 && !fired) {
        fired = true;
        expireRef.current();
      }
    };

    tick();
    if (fired) return;
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);

  const urgent = seconds !== null && seconds < 60;

  return (
    <p
      role="timer"
      aria-live="polite"
      aria-label="Time remaining to complete this booking"
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold tabular-nums transition-colors duration-200 motion-reduce:transition-none",
        urgent
          ? "border-accent/40 bg-accent-soft text-accent-600"
          : "border-navy-200 bg-navy-100 text-navy-900",
      )}
    >
      <Clock className="size-4" aria-hidden="true" />
      <span>
        {seconds === null ? "--:--" : format(seconds)}
        <span className="ml-1.5 text-xs font-semibold text-slate-500">
          left to confirm
        </span>
      </span>
    </p>
  );
}
