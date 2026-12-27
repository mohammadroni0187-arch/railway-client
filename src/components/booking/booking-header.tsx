import Link from "next/link";
import { BrandMark } from "@/components/auth/brand-mark";
import AccountActions from "@/components/auth/account-actions";
import { DEMO_NOTICE } from "@/lib/api";

/**
 * Navy top bar shared by /book, /checkout and /ticket/[ticketId]: brand link,
 * the demo notice (always visible) and the session-aware account actions.
 */
export default function BookingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/90 backdrop-blur-xl supports-[backdrop-filter]:bg-navy-950/75">
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          <BrandMark variant="accent" className="size-9 rounded-xl" />
          <span className="flex flex-col leading-none">
            <span className="text-sm font-bold tracking-tight text-white">
              Railway Booking
            </span>
            <span className="mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45 sm:block">
              Demo booking
            </span>
          </span>
        </Link>

        <span
          role="note"
          className="order-3 w-full rounded-full bg-accent px-3 py-1 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-white sm:order-none sm:w-auto sm:text-[11px]"
        >
          {DEMO_NOTICE}
        </span>

        <AccountActions />
      </div>
    </header>
  );
}
