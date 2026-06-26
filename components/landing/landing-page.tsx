import { AppPreviewSection } from "./app-preview-section";
import { BenefitsSection } from "./benefits-section";
import { CategoriesSection } from "./categories-section";
import { FaqSection } from "./faq-section";
import { HowItWorksSection } from "./how-it-works-section";
import { LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";
import { LandingHero } from "./landing-hero";
import { SafetySection } from "./safety-section";

export function LandingPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <LandingHeader />
      <LandingHero />
      <AppPreviewSection />
      <HowItWorksSection />
      <BenefitsSection />
      <CategoriesSection />
      <SafetySection />
      <FaqSection />
      <LandingFooter />
    </main>
  );
}
