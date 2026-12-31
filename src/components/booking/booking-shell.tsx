import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, TrainFront } from "lucide-react";
import { cn } from "@/lib/utils";
import BookingFooter from "./booking-footer";
import BookingHeader from "./booking-header";

export type BookingHero = {
  eyebrow?: string;
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
};

type BookingShellProps = {
  children: ReactNode;
  /** Optional navy page band. Omit it for pages that keep their own layout. */
  hero?: BookingHero;
  /** Wrapper classes for the content inside <main>. */
  contentClassName?: string;
  className?: string;
};

/**
 * Shared booking-flow frame: navy header, optional page hero, cloud-colored
 * content surface and compact footer. Used by /book, /bookings/[id],
 * /checkout and /ticket/[ticketId].
 */
export default function BookingShell({
  children,
  hero,
  contentClassName,
  className,
}: BookingShellProps) {
  return (
    <div className={cn("flex min-h-dvh flex-col bg-cloud text-navy-950", className)}>
      <a
        href="#booking-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-950 focus:shadow-premium focus:outline-none focus:ring-2 focus:ring-teal-500"
      >
        Skip to content
      </a>

      <BookingHeader />

      {hero ? (
        <section className="relative isolate overflow-hidden bg-navy-950 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-36 size-96 rounded-full bg-teal-500/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-44 left-1/4 size-96 rounded-full bg-emerald-400/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
              maskImage:
                "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 82%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 82%)",
            }}
          />
          <TrainFront
            aria-hidden="true"
            strokeWidth={0.7}
            className="pointer-events-none absolute -bottom-14 right-2 hidden size-64 text-white/[0.06] lg:block"
          />

          <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-7 sm:px-6 sm:pb-24 sm:pt-9">
            {hero.backHref ? (
              <Link
                href={hero.backHref}
                className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-white/65 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-teal-300/70 focus-visible:ring-offset-4 focus-visible:ring-offset-navy-950 motion-reduce:transition-none"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                {hero.backLabel ?? "Back"}
              </Link>
            ) : null}

            <div className={cn(hero.backHref && "mt-5")}>
              {hero.eyebrow ? (
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-300">
                  {hero.eyebrow}
                </p>
              ) : null}
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {hero.title}
              </h1>
              {hero.description ? (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {hero.description}
                </p>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <main
        id="booking-main"
        tabIndex={-1}
        className={cn(
          "flex-1 pb-12 outline-none",
          hero && "-mt-10 sm:-mt-12",
        )}
      >
        {contentClassName ? <div className={contentClassName}>{children}</div> : children}
      </main>

      <BookingFooter />
    </div>
  );
}
