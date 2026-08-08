"use client";

import { type ReactNode, useState } from "react";
import type { Work } from "@/lib/works";
import WorksGrid from "./works-grid";

type Category = "commercial" | "personal";

const TABS: { key: Category; label: string; width: number }[] = [
  { key: "commercial", label: "Client", width: 87 },
  { key: "personal", label: "Personal", width: 91 },
];

export default function WorksSection({
  works,
  children,
}: { works: Work[]; children: ReactNode }) {
  const [active, setActive] = useState<Category[]>([
    "commercial",
    "personal",
  ]);

  const toggle = (key: Category) =>
    setActive((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );

  return (
    <>
      <div className="relative mb-[calc(68px-68*var(--u))]">
        {children}
        <div className="absolute top-[calc(158*var(--u))] left-1/2 flex translate-x-[calc(-327.5*var(--u))] gap-[6px] font-en text-tab">
          {TABS.map((t) => {
            const on = active.includes(t.key);
            return (
              <button
                type="button"
                key={t.key}
                onClick={() => toggle(t.key)}
                aria-pressed={on}
                style={{ width: t.width }}
                className={`flex h-[31px] cursor-pointer items-center justify-center border-2 border-works ${
                  on ? "bg-works text-nav-active" : "bg-transparent text-works"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      <WorksGrid works={works} active={active} />
      {active.length === 0 && <WorksEmpty />}
    </>
  );
}

function WorksEmpty() {
  return (
    <div className="relative mx-auto h-[calc(100dvh-226*var(--u))] w-column max-w-[calc(100vw-40px)]">
      <img
        src="/img/blob/comp-2.webp"
        alt=""
        aria-hidden
        width={1080}
        height={1080}
        className="pointer-events-none absolute top-[calc(50%-230*var(--u))] right-[calc(-48*var(--u))] w-[calc(270*var(--u))]"
      />
      <p className="absolute top-1/2 left-0 w-full -translate-y-1/2 text-center font-jp text-cardtitle leading-card text-works">
        作品はないよ🐤
      </p>
    </div>
  );
}
