import { Armchair, CreditCard, Search, Ticket } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: Search,
    title: "Search your route",
    text: "Enter where you are starting, where you are heading and your travel date.",
  },
  {
    n: "02",
    icon: Armchair,
    title: "Choose your seat",
    text: "Open a coach layout and pick the seat you want — held for 10 minutes.",
  },
  {
    n: "03",
    icon: CreditCard,
    title: "Confirm the booking",
    text: "Review your seats and complete the simulated checkout in a couple of clicks.",
  },
  {
    n: "04",
    icon: Ticket,
    title: "Get your demo ticket",
    text: "Your demo ticket is shown on the website straight away so you can see the full flow end to end.",
  },
] as const;

/** Four-step booking walkthrough on a navy band. */
export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative isolate scroll-mt-24 overflow-hidden bg-navy-950 py-16 text-white sm:py-20 lg:py-24"
      style={{
        backgroundImage:
          "radial-gradient(120% 100% at 50% 0%, #173a82 0%, #10285f 35%, #0a1b44 70%, #071636 100%)",
      }}
    >
      {/* decorative lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/4 size-[26rem] rounded-full bg-accent/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-0 size-[24rem] rounded-full bg-navy-500/30 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 70%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/75 backdrop-blur-sm">
            How it works
          </span>
          <h2 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl">
            Four steps from search to{" "}
            <span className="bg-gradient-to-r from-accent-400 via-accent to-accent-600 bg-clip-text text-transparent">
              ticket
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/65 sm:text-lg">
            The same flow a production railway site would use, running entirely
            on simulated data.
          </p>
        </div>

        {/* steps */}
        <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* dashed connector between the numbered nodes */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-white/20 lg:block"
          />

          {steps.map(({ n, icon: Icon, title, text }, index) => (
            <li key={n} className="relative">
              <div className="flex items-center gap-4 lg:block">
                {/* numbered node */}
                <span className="relative z-10 flex size-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-navy-950/80 text-accent shadow-lg shadow-navy-950/50 backdrop-blur-sm">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40 lg:mt-5 lg:block">
                  Step {n}
                </span>
              </div>

              <h3 className="mt-3 text-lg font-bold tracking-tight text-white lg:mt-2">
                {title}
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/60">
                {text}
              </p>

              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-5 left-0 h-px w-full bg-gradient-to-r from-white/25 to-transparent lg:hidden"
                />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
