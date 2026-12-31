import Link from "next/link";
import { TrainFront } from "lucide-react";
import { cn } from "@/lib/utils";

type RailBondhuBrandProps = {
  /** When provided the brand is a link; omit for non-interactive use. */
  href?: string;
  /** Short line under the wordmark. Pass null to hide it. */
  subtitle?: string | null;
  className?: string;
};

/**
 * RailBondhu wordmark used by the booking-flow header and footer only.
 * The landing page and auth screens keep their original Railway Booking brand.
 */
export default function RailBondhuBrand({
  href,
  subtitle = "Premium demo",
  className,
}: RailBondhuBrandProps) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 via-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-950/40 ring-1 ring-white/20"
      >
        <TrainFront className="size-[18px]" />
      </span>
      <span className="flex min-w-0 flex-col leading-none">
        <span className="text-[15px] font-bold tracking-tight text-white">
          Rail<span className="text-teal-300">Bondhu</span>
        </span>
        {subtitle ? (
          <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45 sm:block">
            {subtitle}
          </span>
        ) : null}
      </span>
    </>
  );

  const baseClass =
    "inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-teal-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950";

  if (href) {
    return (
      <Link href={href} aria-label="RailBondhu home" className={cn(baseClass, className)}>
        {content}
      </Link>
    );
  }

  return <div className={cn(baseClass, className)}>{content}</div>;
}
