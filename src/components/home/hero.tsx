import Link from "next/link";
import { ArrowRight, CalendarCheck, ShieldCheck, Sparkles } from "lucide-react";
import TrainScene from "@/components/auth/train-scene";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const trustChips = [
  { icon: CalendarCheck, label: "8 demo stations" },
  { icon: ShieldCheck, label: "No real payments" },
  { icon: Sparkles, label: "Instant demo tickets" },
];

/**
 * Full-width landing hero: navy gradient, decorative lighting, the headline
 * and both primary calls to action on the left, train illustration on the
 * right. Extra bottom padding leaves room for the search card to overlap.
 */
export default function Hero() {
  return (
    <section
      className="relative isolate overflow-hidden bg-navy-950 text-white"
      style={{
        backgroundImage:
          "radial-gradient(130% 110% at 12% -10%, #1e4fa8 0%, #173a82 22%, #10285f 45%, #0a1b44 72%, #071636 100%)",
      }}
    >
      {/* --- decorative lighting ------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-40 size-[30rem] rounded-full bg-accent/30 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 size-[34rem] rounded-full bg-navy-500/35 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 68%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 68%)",
        }}
      />
      {/* sweeping light beam across the top */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(105deg, transparent 32%, rgba(249,115,22,0.16) 47%, rgba(255,255,255,0.10) 53%, transparent 68%)",
        }}
      />
      {/* dashed route that ties the copy to the illustration */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        fill="none"
        className="pointer-events-none absolute left-1/2 top-16 hidden size-80 -translate-x-1/2 text-white/12 lg:block xl:left-[54%]"
      >
        <path
          d="M8 192 C 90 120, 120 60, 312 12"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
        <circle cx="8" cy="192" r="6" fill="currentColor" />
        <circle cx="312" cy="12" r="6" fill="currentColor" />
      </svg>

      {/* --- content ------------------------------------------------- */}
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-44 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12 lg:px-8 lg:pb-56 lg:pt-20">
        <div className="max-w-xl animate-fade-up motion-reduce:animate-none">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-xs font-semibold text-white/75 backdrop-blur-sm">
            <span className="size-1.5 animate-pulse rounded-full bg-accent motion-reduce:animate-none" />
            Plan · Book · Ride
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.04] tracking-tight sm:text-5xl xl:text-6xl">
            Your{" "}
            <span className="bg-gradient-to-r from-accent-400 via-accent to-accent-600 bg-clip-text text-transparent">
              Journey Starts Here
            </span>
            .
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            Search trains between stations, compare departure and arrival times,
            and reserve your seat in minutes — a convenient, end-to-end railway
            booking experience built for the way people actually travel.
          </p>

          {/* primary calls to action */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#search"
              className={cn(
                buttonVariants({ variant: "accent" }),
                "group h-12 px-7 text-base shadow-accent-glow",
              )}
            >
              Find Your Train
              <ArrowRight
                className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </a>
            <Link
              href="/signUp"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-12 border-white/25 bg-white/[0.06] px-7 text-base text-white backdrop-blur-sm hover:border-white/45 hover:bg-white/[0.14] hover:text-white",
              )}
            >
              Get Started
            </Link>
          </div>

          {/* trust row */}
          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5">
            {trustChips.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-xs font-medium text-white/55 sm:text-sm"
              >
                <Icon className="size-4 text-accent-400" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* --- train illustration ------------------------------------- */}
        <div className="relative animate-fade-in motion-reduce:animate-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-gradient-to-b from-accent/15 via-accent/5 to-transparent blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full border border-dashed border-white/20"
          />
          <div className="relative mx-auto w-full max-w-[620px] animate-float motion-reduce:animate-none">
            <TrainScene />
          </div>

          {/* floating badge over the illustration */}
          <div className="absolute -bottom-4 left-2 hidden rounded-2xl border border-white/15 bg-navy-950/70 px-4 py-3 shadow-card backdrop-blur-md sm:block lg:-left-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
              Next departure
            </p>
            <p className="mt-1 flex items-baseline gap-2 text-sm font-bold text-white">
              <span className="text-accent-400">06:00</span>
              <span className="text-white/40">·</span>
              <span className="text-white/75">Padma Demo Express</span>
            </p>
          </div>
        </div>
      </div>

      {/* subtle ground line so the search card has a surface to sit on */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
    </section>
  );
}
