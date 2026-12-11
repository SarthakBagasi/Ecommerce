import Hero from "@/components/Hero";
import BentoGrid from "@/components/BentoGrid";
import AIShowcaseSection from "@/components/AIShowcaseSection";
import VideoShowcase from "@/components/VideoShowcase";
import PrecisionInternals from "@/components/PrecisionInternals";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-kinetic-bg text-kinetic-text font-sans selection:bg-kinetic-accent/30">
      <Hero />
      <BentoGrid />
      <AIShowcaseSection />
      <VideoShowcase />
      <PrecisionInternals />
      <Footer />
    </main>
  );
}
