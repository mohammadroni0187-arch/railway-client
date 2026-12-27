"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  Info,
  LoaderCircle,
  Lock,
  Mail,
  TriangleAlert,
  User,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { fetchJwt } from "@/lib/auth-token";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";
import { Field, PasswordStrength, VisibilityToggle } from "./field";

type Mode = "signin" | "signup";
type Message = { kind: "success" | "error" | "info"; text: string } | null;
type FieldName = "name" | "email" | "password" | "confirm";
type Errors = Partial<Record<FieldName, string>>;

const MIN_PASSWORD_LENGTH = 8; // Better Auth's default minimum
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Read the `returnTo` query parameter from inside an event handler.
 *
 * `window.location` is used instead of `useSearchParams()` on purpose: the
 * Next 16 docs recommend it when the URL is only needed in a handler, and it
 * keeps these pages prerenderable without a Suspense boundary. The value must
 * be a same-site path (starts with "/" but not "//"), so it can never bounce
 * the user to another origin.
 */
function readReturnTo(): string | null {
  const raw = new URLSearchParams(window.location.search).get("returnTo");
  if (!raw) return null;
  const value = raw.trim();
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

const copy = {
  signin: {
    title: "Welcome Back",
    subtitle: "Sign in to continue your journey.",
    submit: "Sign in",
    loading: "Signing in…",
    switchPrompt: "Don’t have an account?",
    switchLabel: "Create one",
  },
  signup: {
    title: "Create Your Account",
    subtitle: "Sign up to start booking demo train tickets.",
    submit: "Create account",
    loading: "Creating account…",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
  },
} as const;

type AuthCardProps = {
  initialMode?: Mode;
};

export default function AuthCard({ initialMode = "signin" }: AuthCardProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const isSignup = mode === "signup";
  const text = copy[mode];

  function switchMode(next: Mode) {
    if (loading || next === mode) return;

    // Keep the URL honest (the visible form matches the path) and carry the
    // return URL across the sign-in <-> sign-up link, re-validated the same
    // way as after a successful submit.
    const base = next === "signin" ? "/signIn" : "/signUp";
    const returnTo = readReturnTo();
    router.replace(
      returnTo ? `${base}?returnTo=${encodeURIComponent(returnTo)}` : base,
    );

    setMode(next);
    setMessage(null);
    setErrors({});
    setShowPassword(false);
    setShowConfirm(false);
    setPassword("");
    setConfirm("");
  }

  /** Drop a field's error as soon as the user starts fixing it. */
  function clearError(name: FieldName) {
    setErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  function validate(data: FormData): Errors {
    const next: Errors = {};
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const pass = String(data.get("password") ?? "");
    const passConfirm = String(data.get("confirm") ?? "");

    if (isSignup && name.length < 2) {
      next.name = "Please enter your name.";
    }
    if (!email) {
      next.email = "Please enter your email.";
    } else if (!EMAIL_PATTERN.test(email)) {
      next.email = "Enter a valid email address.";
    }
    if (!pass) {
      next.password = "Please enter your password.";
    } else if (pass.length < MIN_PASSWORD_LENGTH) {
      next.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (isSignup && pass !== passConfirm) {
      next.confirm = "Passwords do not match.";
    }

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    // Read the values straight from the form. Nothing is logged or stored.
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validate(data);

    if (Object.keys(found).length > 0) {
      setErrors(found);
      setMessage({ kind: "error", text: "Please fix the highlighted fields." });
      return;
    }

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const pass = String(data.get("password") ?? "");

    setErrors({});
    setLoading(true);
    setMessage(null);

    try {
      const result = isSignup
        ? await authClient.signUp.email({ name, email, password: pass })
        : await authClient.signIn.email({ email, password: pass });

      if (result.error) {
        setMessage({
          kind: "error",
          text: result.error.message || "Something went wrong. Please try again.",
        });
        return;
      }

      // Take the JWT while the Better Auth session cookie is fresh. It is
      // kept only in memory; api.ts refreshes it automatically on a 401.
      await fetchJwt(true);

      form.reset();
      setPassword("");
      setConfirm("");
      setMessage({
        kind: "success",
        text: isSignup
          ? "Account created successfully — you are signed in."
          : "Signed in successfully. All aboard!",
      });

      // Honour a return URL (for example /book?...) captured when an
      // unauthenticated visitor clicked "Book".
      const returnTo = readReturnTo();
      if (returnTo) router.replace(returnTo);
    } catch {
      setMessage({
        kind: "error",
        text: "Could not reach the server. Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleForgotPassword() {
    setMessage({
      kind: "info",
      text: "Password reset is not available in this demo — create a new account instead.",
    });
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card">
      {/* brand accent bar */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-navy-950 via-navy-700 to-accent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full bg-accent/10 blur-2xl"
      />

      <div className="relative px-6 pb-6 pt-8 sm:px-8 sm:pb-7">
        {/* brand identity */}
        <div className="flex items-center gap-3">
          <BrandMark className="size-10 rounded-xl" />
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-navy-900">
              Railway Booking
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Secure demo access
            </p>
          </div>
        </div>

        {/* heading */}
        <div className="mt-6">
          <h2
            key={`title-${mode}`}
            className="animate-fade-up text-[1.7rem] font-bold leading-tight tracking-tight text-navy-900 sm:text-3xl motion-reduce:animate-none"
          >
            {text.title}
          </h2>
          <p
            key={`subtitle-${mode}`}
            className="animate-fade-up mt-1.5 text-sm text-slate-500 motion-reduce:animate-none"
          >
            {text.subtitle}
          </p>
        </div>

        {/* demo notice */}
        <div
          role="note"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-accent/25 bg-accent-soft px-3.5 py-3 text-[13px] leading-snug text-orange-900"
        >
          <TriangleAlert
            className="mt-0.5 size-4 shrink-0 text-accent"
            aria-hidden="true"
          />
          <p>
            <span className="font-semibold">Demo only — not valid for travel.</span>{" "}
            Use a fictitious name and a password you do not use anywhere else.
          </p>
        </div>

        {/* sign in / sign up toggle */}
        <div className="relative mt-5 grid grid-cols-2 rounded-2xl border border-slate-200/80 bg-slate-100 p-1">
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-sm ring-1 ring-slate-200 transition-transform duration-300 ease-out motion-reduce:transition-none",
              isSignup ? "translate-x-full" : "translate-x-0",
            )}
          />
          {(["signin", "signup"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => switchMode(item)}
              disabled={loading}
              aria-pressed={mode === item}
              className={cn(
                "relative z-10 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-navy-700/40 disabled:cursor-not-allowed motion-reduce:transition-none",
                mode === item ? "text-navy-900" : "text-slate-500 hover:text-navy-900",
              )}
            >
              {item === "signin" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
          {isSignup && (
            <Field
              id="name"
              name="name"
              label="Full name"
              type="text"
              autoComplete="name"
              disabled={loading}
              icon={User}
              placeholder="e.g. Rahim Uddin"
              error={errors.name}
              onChange={() => clearError("name")}
              animate
            />
          )}

          <Field
            id="email"
            name="email"
            label="Email address"
            type="email"
            autoComplete="email"
            disabled={loading}
            icon={Mail}
            placeholder="you@example.com"
            error={errors.email}
            onChange={() => clearError("email")}
          />

          <div className="flex flex-col gap-1.5">
            <Field
              id="password"
              name="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              disabled={loading}
              icon={Lock}
              placeholder={
                isSignup
                  ? `At least ${MIN_PASSWORD_LENGTH} characters`
                  : "Enter your password"
              }
              error={errors.password}
              value={password}
              onChange={(value) => {
                setPassword(value);
                clearError("password");
                clearError("confirm");
              }}
              trailing={
                <VisibilityToggle
                  shown={showPassword}
                  onToggle={() => setShowPassword((value) => !value)}
                  disabled={loading}
                />
              }
            />
            {isSignup && <PasswordStrength value={password} />}
          </div>

          {isSignup && (
            <Field
              id="confirm"
              name="confirm"
              label="Confirm password"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              disabled={loading}
              icon={Lock}
              placeholder="Repeat your password"
              error={errors.confirm}
              value={confirm}
              onChange={(value) => {
                setConfirm(value);
                clearError("confirm");
              }}
              animate
              trailing={
                <VisibilityToggle
                  shown={showConfirm}
                  onToggle={() => setShowConfirm((value) => !value)}
                  disabled={loading}
                />
              }
            />
          )}

          {!isSignup && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <label
                htmlFor="remember"
                className="flex cursor-pointer items-center gap-2 text-slate-600 select-none"
              >
                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  defaultChecked
                  className="size-4 rounded border-slate-300 accent-navy-900"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="rounded text-sm font-medium text-navy-700 outline-none transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-navy-700/40"
              >
                Forgot password?
              </button>
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="group relative mt-1 h-12 w-full rounded-xl bg-gradient-to-b from-navy-800 to-navy-900 pr-14 text-[15px] font-semibold shadow-[0_18px_34px_-18px_rgba(7,22,54,0.95)] hover:from-navy-700 hover:to-navy-800 hover:shadow-[0_20px_38px_-18px_rgba(7,22,54,0.95)]"
          >
            <span className="truncate">{loading ? text.loading : text.submit}</span>
            <span
              aria-hidden="true"
              className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg bg-accent text-white shadow-md transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
            >
              {loading ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <ArrowRight className="size-4" />
              )}
            </span>
          </Button>

          <div aria-live="polite">
            {message && (
              <p
                role={message.kind === "error" ? "alert" : "status"}
                className={cn(
                  "flex animate-fade-up items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm motion-reduce:animate-none",
                  message.kind === "error"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : message.kind === "info"
                      ? "border-navy-200 bg-navy-100 text-navy-800"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700",
                )}
              >
                {message.kind === "error" ? (
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                ) : message.kind === "info" ? (
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                )}
                <span>{message.text}</span>
              </p>
            )}
          </div>
        </form>

        {/* alternate mode */}
        <p className="mt-5 border-t border-slate-100 pt-4 text-center text-sm text-slate-500">
          {text.switchPrompt}{" "}
          <button
            type="button"
            onClick={() => switchMode(isSignup ? "signin" : "signup")}
            disabled={loading}
            className="rounded font-semibold text-navy-700 outline-none transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-navy-700/40 disabled:cursor-not-allowed"
          >
            {text.switchLabel}
          </button>
        </p>
      </div>
    </div>
  );
}
