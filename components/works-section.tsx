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
    setActive((prev) => {
      if (!prev.includes(key)) return [...prev, key];
      const next = prev.filter((k) => k !== key);
      return next.length
        ? next
        : TABS.filter((t) => t.key !== key).map((t) => t.key);
    });

  return (
    <>
      <div className="relative">
        {children}
        <div className="absolute top-[158px] left-1/2 flex -translate-x-[327.5px] gap-[6px] font-en text-tab">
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
    </>
  );
}
