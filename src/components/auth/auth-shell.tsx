import AuthCard from "./auth-card";
import HeroPanel from "./hero-panel";

type AuthShellProps = {
  initialMode?: "signin" | "signup";
};

/**
 * Two-column authentication layout shared by the sign-in and sign-up routes.
 *
 * A single navy gradient runs behind the entire viewport — hero column and
 * form column alike — so there is no plain white panel anywhere. The white
 * auth card sits on top of it with a translucent glass frame, which keeps
 * form contrast high while the background stays fully immersive.
 */
export default function AuthShell({ initialMode = "signin" }: AuthShellProps) {
  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-navy-950 text-white lg:grid lg:grid-cols-[1.05fr_1fr] xl:grid-cols-[1.15fr_1fr]">
      {/* --- full-screen background ---------------------------------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(125% 95% at 12% -5%, #1e4fa8 0%, #173a82 24%, #10285f 48%, #0a1b44 74%, #071636 100%)",
        }}
      />
      {/* orange lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-48 size-[32rem] rounded-full bg-accent/25 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 -left-40 size-[32rem] rounded-full bg-accent/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 size-[30rem] -translate-x-1/2 rounded-full bg-navy-500/30 blur-[120px]"
      />
      {/* dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.95), transparent 65%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.95), transparent 65%)",
        }}
      />
      {/* diagonal light sweep across the top */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-55"
        style={{
          backgroundImage:
            "linear-gradient(105deg, transparent 30%, rgba(249,115,22,0.20) 46%, rgba(255,255,255,0.10) 54%, transparent 70%)",
        }}
      />

      {/* --- left: railway hero --------------------------------------- */}
      <HeroPanel />

      {/* --- right: authentication card ------------------------------- */}
      <section className="relative flex flex-1 items-center justify-center border-t border-white/10 px-4 py-9 sm:px-8 lg:border-l lg:border-t-0 lg:px-10 lg:py-12 xl:px-14">
        {/* soft light pooling behind the card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[110px]"
        />

        <div className="relative w-full max-w-[27rem] animate-fade-up motion-reduce:animate-none">
          {/* translucent glass frame around the card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-[2.5rem] bg-white/[0.07] ring-1 ring-white/15 backdrop-blur-md"
          />

          <div className="relative">
            <AuthCard initialMode={initialMode} />
          </div>

          <p className="relative mt-6 text-center text-xs leading-relaxed text-white/65">
            Demo project built for learning · No real tickets, payments or
            personal data are stored.
          </p>
        </div>
      </section>
    </main>
  );
}
