import Footer from "@/components/Footer";
import HomeShell from "@/components/HomeShell";
import ProjectsSection from "@/components/ProjectsSection";
import QuotesLastSection from "@/components/QuotesLastSection";
import QuotesSection from "@/components/QuotesSection";
import SkillsSection from "@/components/SkillsSection";

export default function HomePage() {
  return (
    <HomeShell>
      <QuotesSection />
      <ProjectsSection />
      <SkillsSection />
      <QuotesLastSection />
      <Footer />
    </HomeShell>
  );
}
