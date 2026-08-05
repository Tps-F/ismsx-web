import Noise from "@/components/noise";
import PageHeader from "@/components/page-header";
import WorksSection from "@/components/works-section";
import { works } from "@/lib/works";

export const dynamic = "force-dynamic";

export default function Works() {
  return (
    <>
      <Noise />
      <main>
        <WorksSection works={works}>
          <PageHeader
            title="works"
            current="works"
            accent="works"
            curve="works"
          />
        </WorksSection>
      </main>
    </>
  );
}
