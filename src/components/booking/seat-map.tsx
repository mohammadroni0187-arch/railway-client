"use client";

import type { CoachSeat } from "@/lib/api";
import { cn } from "@/lib/utils";

type SeatMapProps = {
  seats: CoachSeat[];
  /** Seats the signed-in user has selected (before holding). */
  selected: string[];
  /** Seats locked by the active hold — shown as selected, not clickable. */
  heldSeatIds?: string[];
  /** Locks every seat while a request is in flight. */
  disabled?: boolean;
  onToggle: (seatId: string) => void;
};

const legend = [
  { key: "available", label: "Available", swatch: "border-slate-300 bg-white" },
  { key: "selected", label: "Selected", swatch: "border-accent bg-navy-900" },
  { key: "held", label: "Held", swatch: "border-amber-300 bg-amber-100" },
  { key: "booked", label: "Booked", swatch: "border-slate-300 bg-slate-200" },
] as const;

/**
 * Interactive seat grid.
 *
 * Available seats are clickable, the user's own selection turns navy/orange,
 * "held" (someone else's active hold) and "booked" seats are disabled with a
 * strike-through, so the three states are distinguishable without colour
 * alone (they also differ in border, cursor and text decoration).
 */
export default function SeatMap({
  seats,
  selected,
  heldSeatIds = [],
  disabled = false,
  onToggle,
}: SeatMapProps) {
  const selectedSet = new Set(selected);
  const heldSet = new Set(heldSeatIds);

  return (
    <div>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
        {legend.map((item) => (
          <li key={item.key} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn("size-3.5 rounded border-2", item.swatch)}
            />
            {item.label}
          </li>
        ))}
      </ul>

      <div
        role="group"
        aria-label="Seat map"
        className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6"
      >
        {seats.map((seat) => {
          const isSelected = selectedSet.has(seat.id);
          const isHeld = seat.status === "held";
          const isBooked = seat.status === "booked";
          const isLocked = isHeld || isBooked;
          const isOwnHold = heldSet.has(seat.id);

          return (
            <button
              key={seat.id}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled || isLocked}
              title={
                isBooked
                  ? `Seat ${seat.number} — booked`
                  : isHeld
                    ? `Seat ${seat.number} — held by another shopper`
                    : isOwnHold
                      ? `Seat ${seat.number} — held by you`
                      : isSelected
                        ? `Seat ${seat.number} — selected`
                        : `Seat ${seat.number} — available`
              }
              onClick={() => onToggle(seat.id)}
              className={cn(
                "flex aspect-square items-center justify-center rounded-xl border-2 text-sm font-bold outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent/60 motion-reduce:transition-none",
                isSelected || isOwnHold
                  ? "border-accent bg-navy-900 text-white shadow-md shadow-navy-900/25"
                  : isHeld
                    ? "cursor-not-allowed border-amber-300 bg-amber-100 text-amber-700"
                    : isBooked
                      ? "cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400 line-through"
                      : disabled
                        ? "cursor-not-allowed border-slate-200 bg-white text-slate-400"
                        : "border-slate-300 bg-white text-navy-900 hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft hover:shadow-soft",
              )}
            >
              {seat.number}
            </button>
          );
        })}
      </div>
    </div>
  );
}
