import { CircleCheck, Clock, XCircle } from "lucide-react";
import type { Booking } from "@/lib/api";
import { cn } from "@/lib/utils";

type BookingStatusBadgeProps = {
  status: Booking["status"];
  paymentStatus: Booking["paymentStatus"];
  className?: string;
};

/**
 * Status pill derived only from backend booking fields.
 * Expired wins over every other badge; paid bookings never expire.
 */
export default function BookingStatusBadge({
  status,
  paymentStatus,
  className,
}: BookingStatusBadgeProps) {
  const expired = status === "expired";
  const paid = !expired && paymentStatus === "paid";

  const label = expired ? "Expired" : paid ? "Paid" : "Payment pending";
  const Icon = expired ? XCircle : paid ? CircleCheck : Clock;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em]",
        expired
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : paid
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-amber-200 bg-amber-50 text-amber-800",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
