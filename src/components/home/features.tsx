import { Armchair, Search, ShieldCheck, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Search,
    title: "Train Search",
    text: "Pick an origin, a destination and a date to instantly see every simulated service on that route.",
    accent: "navy",
  },
  {
    icon: Armchair,
    title: "Seat Selection",
    text: "Choose your coach and seat from a live layout, with a 10-minute hold while you decide.",
    accent: "accent",
  },
  {
    icon: ShieldCheck,
    title: "Secure Booking",
    text: "Seat holds, live availability checks and a guided checkout keep every step of the booking consistent.",
    accent: "navy",
  },
  {
    icon: Ticket,
    title: "Digital Demo Tickets",
    text: "Your demo ticket appears on the website the moment the mock payment clears.",
    accent: "accent",
  },
] as const;

const accentTile = {
  navy: "bg-navy-900 text-white shadow-md shadow-navy-900/25 ring-1 ring-navy-800",
  accent:
    "bg-gradient-to-br from-accent-400 to-accent-600 text-white shadow-md shadow-accent/30 ring-1 ring-accent/30",
} as const;

/** Four-up feature grid on a light background. */
export default function Features() {
  return (
    <section
      id="features"
      className="relative scroll-mt-24 overflow-hidden bg-white py-16 sm:py-20 lg:py-24"
      style={{
        backgroundImage:
          "radial-gradient(90% 60% at 50% 0%, #f6f8fc 0%, #ffffff 55%, #ffffff 100%)",
      }}
    >
      {/* decorative accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/3 size-64 rounded-full bg-navy-200/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-10 size-56 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* section heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-navy-100/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-navy-700">
            Everything in one place
          </span>
          <h2 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight text-navy-950 sm:text-4xl">
            Built for the whole journey
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            From the first search to the final ticket, every step is designed to
            be quick, clear and honest about what is simulated.
          </p>
        </div>

        {/* cards */}
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text, accent }) => (
            <li
              key={title}
              className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-navy-200 hover:shadow-card motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none",
                  accentTile[accent],
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-base font-bold tracking-tight text-navy-950">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
