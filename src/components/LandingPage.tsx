import { AuroraHero } from "@/components/ui/futuristic-hero-section";

interface LandingPageProps {
  onStartAnalyzing: () => void;
}

const LandingPage = ({ onStartAnalyzing }: LandingPageProps) => {
  return (
    <div className="w-full">
      <AuroraHero onStartAnalyzing={onStartAnalyzing} />
    </div>
  );
};

export { LandingPage };