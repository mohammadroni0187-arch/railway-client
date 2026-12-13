import Link from "next/link";
import { BrandMark } from "@/components/auth/brand-mark";

/**
 * The copyright year is read during a static prerender, where `new Date()` is
 * an unstable value. `"use cache"` computes it once and stores the result so
 * the page still prerenders as a static shell.
 */
async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

const exploreLinks = [
  { href: "#search", label: "Search trains" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
];

const accountLinks = [
  { href: "/signIn", label: "Sign in" },
  { href: "/signUp", label: "Create account" },
];

/** Site footer: brand, navigation and the demo disclaimer. */
export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-navy-950 text-white">
      {/* decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[36rem] -translate-x-1/2 rounded-full bg-accent/12 blur-[100px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
          {/* brand */}
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <BrandMark variant="accent" className="size-10 rounded-xl" />
              <div className="leading-tight">
                <p className="text-base font-bold tracking-tight">Railway Booking</p>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                  Demo platform
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/55">
              Search trains, compare timings and walk through the entire booking
              flow — built as a learning project, running on simulated data.
            </p>
          </div>

          {/* explore */}
          <nav aria-label="Explore">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-white/65 outline-none transition-colors duration-200 hover:text-accent-400 focus-visible:text-accent-400 motion-reduce:transition-none"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* account */}
          <nav aria-label="Account">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">
              Account
            </h2>
            <ul className="mt-4 space-y-2.5">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/65 outline-none transition-colors duration-200 hover:text-accent-400 focus-visible:text-accent-400 motion-reduce:transition-none"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* notice */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent-400">
              Important
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-white/55">
              All trains, schedules, fares and tickets on this site are
              simulated demonstrations. Nothing here is valid for travel, and no
              real payments are processed.
            </p>
          </div>
        </div>

        {/* bottom bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/40">
            © <CopyrightYear /> Railway Booking · Learning demo
          </p>
          <p className="text-xs text-white/40">
            Not affiliated with Bangladesh Railway.
          </p>
        </div>
      </div>
    </footer>
  );
}
