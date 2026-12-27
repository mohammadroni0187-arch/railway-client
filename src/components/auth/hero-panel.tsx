import { Search, ShieldCheck, Ticket } from "lucide-react";
import { BrandMark } from "./brand-mark";
import TrainScene from "./train-scene";

const features = [
  {
    icon: Search,
    title: "Easy Train Search",
    text: "Compare timings across 8 stations in seconds.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Booking",
    text: "Seat holds, live seat availability and a guided, safe checkout.",
  },
  {
    icon: Ticket,
    title: "Digital Demo Tickets",
    text: "A demo ticket on the website the moment the mock payment clears.",
  },
];

const stats = [
  { value: "8", label: "Stations" },
  { value: "10 min", label: "Seat hold" },
  { value: "3 steps", label: "To a ticket" },
];

/** Left-hand hero column of the authentication screens. */
export default function HeroPanel() {
  return (
    <section className="relative isolate flex flex-col justify-between gap-6 overflow-hidden px-6 py-8 text-white sm:gap-7 sm:px-10 sm:py-9 lg:px-12 lg:py-11 xl:px-16">
      {/* decorative shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 size-80 rounded-full bg-accent/25 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full bg-navy-500/30 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.95), transparent 62%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.95), transparent 62%)",
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        fill="none"
        className="pointer-events-none absolute -right-16 bottom-24 hidden size-56 text-white/15 lg:block"
      >
        <path
          d="M14 206 C 70 140, 150 176, 206 26"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="5 9"
          strokeLinecap="round"
        />
        <circle cx="14" cy="206" r="5" fill="currentColor" />
        <circle cx="206" cy="26" r="5" fill="currentColor" />
      </svg>

      {/* brand */}
      <div className="relative flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandMark variant="accent" />
          <div className="leading-tight">
            <p className="text-base font-bold tracking-tight">Railway Booking</p>
            <p className="text-xs text-white/55">Demo platform · Bangladesh</p>
          </div>
        </div>
        <span className="hidden rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 sm:inline-flex">
          Learning demo
        </span>
      </div>

      {/* headline */}
      <div className="relative max-w-xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/75 backdrop-blur-sm">
          <span className="size-1.5 animate-pulse rounded-full bg-accent motion-reduce:animate-none" />
          Plan · Book · Ride
        </span>
        <h1 className="mt-5 text-3xl font-bold leading-[1.06] tracking-tight sm:text-4xl xl:text-5xl">
          Your{" "}
          <span className="bg-gradient-to-r from-accent-400 via-accent to-accent-600 bg-clip-text text-transparent">
            Journey Starts Here
          </span>
          .
        </h1>
        <p className="mt-4 hidden max-w-lg text-base leading-relaxed text-white/70 sm:block sm:text-lg">
          Search trains, compare timings and reserve your seat in minutes — a
          smooth, end-to-end railway booking experience built for the way people
          actually travel.
        </p>
      </div>

      {/* feature highlights */}
      <ul className="relative hidden gap-2.5 sm:grid xl:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="group flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-sm transition-colors duration-300 hover:border-accent/40 hover:bg-white/[0.1] motion-reduce:transition-none"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent/30 to-accent/10 text-accent ring-1 ring-accent/30">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight">{title}</p>
              <p className="mt-1 text-xs leading-snug text-white/60">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* illustration */}
      <div className="relative hidden md:block">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-gradient-to-b from-accent/12 to-transparent blur-2xl"
        />
        <div className="relative mx-auto w-full max-w-[560px] animate-float motion-reduce:animate-none">
          <TrainScene />
        </div>
      </div>

      {/* stats + legal */}
      <div className="relative">
        <div className="hidden gap-10 border-t border-white/10 pt-5 xl:flex">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-xl font-bold tracking-tight text-white">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-[11px] leading-relaxed text-white/45">
          Simulated data only — no real tickets or payments. Not affiliated with
          Bangladesh Railway.
        </p>
      </div>
    </section>
  );
}
