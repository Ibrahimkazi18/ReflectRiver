
import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { Stats } from "@/components/landing/stats";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Pricing } from "@/components/landing/pricing";
import { Footer } from "@/components/landing/footer";

export default function HomePage() {
  return (
    <main className="min-h-screen w-full bg-mesh-river">
      <Navbar />
      <Hero />
      <Features />
      <Stats />
      <HowItWorks />
      <Pricing />
      <Footer />
    </main>
  );
}

