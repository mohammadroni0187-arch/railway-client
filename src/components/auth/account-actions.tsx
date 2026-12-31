"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { signOut } from "@/lib/auth-token";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AccountActionsProps = {
  /** Visual style for the signed-out Sign Up button. Defaults to landing accent. */
  signUpVariant?: "accent" | "teal";
};

/**
 * Session-aware account block used by the site header and the booking header.
 *
 * Better Auth's `useSession()` starts as `{ data: null, isPending: true }` and
 * only fetches in the browser, so the pending state renders same-sized
 * placeholders: a signed-in visitor never sees a "Sign In" flash and the
 * header does not jump when the session arrives.
 */
export default function AccountActions({
  signUpVariant = "accent",
}: AccountActionsProps = {}) {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setError(null);

    const confirmed = await signOut();
    setSigningOut(false);

    if (!confirmed) {
      setError("Sign out failed — check your connection and try again.");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  // Session still loading: same footprint as the signed-out buttons.
  if (isPending) {
    return (
      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="h-9 w-16 animate-pulse rounded-xl bg-white/10" />
        <span
          className={cn(
            "h-9 w-20 animate-pulse rounded-xl",
            signUpVariant === "teal" ? "bg-teal-400/30" : "bg-accent/30",
          )}
        />
      </div>
    );
  }

  const user = data?.user;
  const displayName =
    (typeof user?.name === "string" && user.name.trim()) ||
    (typeof user?.email === "string" && user.email) ||
    "your account";

  return (
    <div className="relative flex items-center gap-2">
      {user ? (
        <>
          <span
            className="hidden max-w-[10rem] truncate text-sm font-semibold text-white/85 sm:block"
            title={displayName}
          >
            Hi, {displayName}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-busy={signingOut}
            className="text-white/80 hover:bg-white/10 hover:text-white"
          >
            {signingOut ? (
              <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            Sign out
          </Button>
        </>
      ) : (
        <>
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
              buttonVariants({ variant: signUpVariant, size: "sm" }),
              signUpVariant === "teal" ? "shadow-teal-700/25" : "shadow-accent-glow",
            )}
          >
            Sign Up
          </Link>
        </>
      )}

      {error && (
        <p
          role="alert"
          className="absolute right-0 top-11 z-50 w-max rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 shadow-card"
        >
          {error}
        </p>
      )}
    </div>
  );
}
