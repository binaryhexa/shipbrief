import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { CtaSection } from "@/features/landing/cta-section";
import { FeatureGrid } from "@/features/landing/feature-grid";
import { HeroSection } from "@/features/landing/hero-section";
import { LiveDemoWidget } from "@/features/landing/live-demo-widget";
import { PricingSection } from "@/features/landing/pricing-section";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <LiveDemoWidget />
        <FeatureGrid />
        <PricingSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
