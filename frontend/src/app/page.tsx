import Header from "@/components/header";
import HeroSection from "@/components/sections/hero-section";
import TestStructureSection from "@/components/sections/test-structure-section";
import AnalyticsSection from "@/components/sections/analytics-section";
import PricingSection from "@/components/sections/pricing-section";
import StreakSection from "@/components/sections/streak-section";
import SecuritySection from "@/components/sections/security-section";
import FeaturesStrip from "@/components/sections/features-strip";
import FinalCTA from "@/components/sections/final-cta";
import Footer from "@/components/sections/footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFAF5] dark:bg-[#1a1a1a] transition-colors">
      <Header />
      <HeroSection />
      <TestStructureSection />
      <AnalyticsSection />
      <PricingSection />
      <StreakSection />
      <SecuritySection />
      <FeaturesStrip />
      <FinalCTA />
      <Footer />
    </div>
  );
}
