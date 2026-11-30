import SectionHeader from "@/components/SectionHeader";
import ExpertCard from "@/components/ExpertCard";
import { experts } from "@/data/experts";

interface ExpertsSectionProps {
  subtitle?: string;
}

const ExpertsSection = ({ subtitle }: ExpertsSectionProps) => {
  return (
    <section
      id="eksperter"
      style={{
        backgroundColor: "hsl(150 10% 97%)",
        paddingTop: "112px",
        paddingBottom: "112px",
      }}
    >
      <div className="container-narrow">
        <div style={{ marginBottom: "56px" }}>
          <SectionHeader
            title="Møt ekspertene"
            subtitle={subtitle}
          />
        </div>

        <div className="grid lg:grid-cols-3 auto-rows-fr items-stretch gap-y-8 gap-x-5 lg:gap-x-8 max-w-xl lg:max-w-6xl mx-auto">
          {experts.map((expert) => (
            <ExpertCard key={expert.name} expert={expert} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExpertsSection;
