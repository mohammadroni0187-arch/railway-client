import Link from "next/link";
import AccountActions from "@/components/auth/account-actions";
import RailBondhuBrand from "./railbondhu-brand";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/#search", label: "Search Trains" },
] as const;

/**
 * Premium navy header shared by the booking-flow pages: RailBondhu wordmark,
 * real navigation links and the unchanged session-aware account actions.
 */
export default function BookingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/95 backdrop-blur-xl supports-[backdrop-filter]:bg-navy-950/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 lg:gap-7">
          <RailBondhuBrand href="/" subtitle="Premium demo" />

          <nav aria-label="Booking navigation" className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-teal-300/70 motion-reduce:transition-none"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <AccountActions signUpVariant="teal" />
        </div>
      </div>
    </header>
  );
}
