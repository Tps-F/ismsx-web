import Nav, { type PageKey } from "./nav";
import {
  HEADER_BOX,
  headerCurve,
  newHeaderSeed,
  type HeaderCurveKey,
} from "@/lib/header-curve";

type Props = {
  title: string;
  current?: PageKey;
  accent: "about" | "works" | "contact";
  curve: HeaderCurveKey;
  seed?: number;
};

const ACCENT_TEXT = {
  about: "text-about",
  works: "text-works",
  contact: "text-contact",
} as const;

export default function PageHeader({
  title,
  current,
  accent,
  curve,
  seed,
}: Props) {
  const accentClass = ACCENT_TEXT[accent];
  const d = headerCurve(curve, seed ?? newHeaderSeed());
  return (
    <div className="relative mx-auto h-[calc(226*var(--u))] w-column max-w-[calc(100vw-40px)]">
      <div className="absolute top-[calc(46*var(--u))] right-0">
        <Nav current={current} />
      </div>
      <svg
        aria-hidden
        viewBox={`0 0 ${HEADER_BOX.width} ${HEADER_BOX.height}`}
        fill="none"
        className={`pointer-events-none absolute inset-0 overflow-visible ${accentClass}`}
      >
        <path d={d} stroke="currentColor" strokeWidth={3} />
      </svg>
      <h1
        className={`absolute top-[calc(99*var(--u))] left-0 text-title leading-none ${accentClass}`}
      >
        {title}
      </h1>
    </div>
  );
}
