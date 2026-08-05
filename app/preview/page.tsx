import WorksGrid from "@/components/works-grid";
import type { Work } from "@/lib/works";
import { works } from "@/lib/works";

const sample: Work = {
  ...works[0],
  name: "Adobe “MAX Challenge” (2024) 参考作品",
  date: "2024-10-01",
  images: [works[0].images[0], works[1].images[0]],
};

export default function Preview() {
  return <WorksGrid works={[sample, ...works.slice(1, 9)]} forceHover />;
}
