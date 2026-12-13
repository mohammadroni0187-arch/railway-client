import Link from "next/link";
import { BrandMark } from "@/components/auth/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "#search", label: "Search trains" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
];

/** Sticky top navigation shared by the landing page. */
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/85 backdrop-blur-xl supports-[backdrop-filter]:bg-navy-950/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          <BrandMark variant="accent" className="size-9 rounded-xl" />
          <span className="flex flex-col leading-none">
            <span className="text-sm font-bold tracking-tight text-white sm:text-[15px]">
              Railway Booking
            </span>
            <span className="mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45 sm:block">
              Demo platform
            </span>
          </span>
        </Link>

        {/* section links */}
        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 outline-none transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 motion-reduce:transition-none"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* account actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/signIn"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "text-white/80 hover:bg-white/10 hover:text-white",
            )}
          >
            Sign In
          </Link>
          <Link
            href="/signUp"
            className={cn(
              buttonVariants({ variant: "accent", size: "sm" }),
              "shadow-accent-glow",
            )}
          >
            Sign Up
          </Link>
        </div>
      </div>
    </header>
  );
}
