import Link from "next/link";
import RailBondhuBrand from "./railbondhu-brand";

/** Compact navy footer shared by the booking-flow pages. */
export default function BookingFooter() {
  return (
    <footer className="border-t border-white/10 bg-navy-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between">
        <RailBondhuBrand href="/" subtitle="Learning project · Demo only" />

        <p className="max-w-md text-xs leading-relaxed text-white/50">
          Simulated trains, seats, payments and tickets for learning only. Not
          affiliated with Bangladesh Railway, and never valid for travel.
        </p>

        <nav aria-label="Footer" className="flex items-center gap-5 text-xs font-semibold">
          <Link
            href="/"
            className="rounded-md text-white/65 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-teal-300/70 motion-reduce:transition-none"
          >
            Home
          </Link>
          <Link
            href="/#search"
            className="rounded-md text-white/65 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-teal-300/70 motion-reduce:transition-none"
          >
            Search Trains
          </Link>
        </nav>
      </div>
    </footer>
  );
}
