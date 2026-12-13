import Features from "@/components/home/features";
import Hero from "@/components/home/hero";
import HowItWorks from "@/components/home/how-it-works";
import SiteFooter from "@/components/home/site-footer";
import SiteHeader from "@/components/home/site-header";
import TrainSearch from "@/components/home/train-search";

export default function Home() {
  return (
    <>
      <SiteHeader />

      {/* Explicit white so the landing page never falls through to the
          OS dark-mode background token in the gap under the hero. */}
      <main className="flex-1 bg-white">
        <Hero />
        <TrainSearch />
        <Features />
        <HowItWorks />
      </main>

      <SiteFooter />
    </>
  );
}
