"use client";

import { useEffect, useState } from "react";
import { worksImage, worksSrcSet } from "@/lib/image";
import { GRID_WIDTH, POPUP_WIDTH, type Work, displayDate } from "@/lib/works";

const PLACEHOLDER_DESCRIPTION =
  "あああああああああああああああああああああああ\nあああああああああああああああああああああああ\nあああああああああああああああああああああああ\nあああああああああああああああああああああ";
const EAGER_TILES = 18;
const PRIORITY_TILES = 3;

function Popup({ work, onClose }: { work: Work; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-canvas/60">
      <button
        type="button"
        aria-label="閉じる"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div className="relative flex h-[1166px] max-h-[calc(100dvh-80px)] w-[824px] max-w-[calc(100vw-76px)] flex-col overflow-hidden rounded-[44px] bg-white pb-[64px] lg:rounded-[15px]">
        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className="group absolute top-[28px] left-[28px] flex size-[40px] cursor-pointer items-center justify-center rounded-full bg-[#FF3B30]"
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            className="hidden size-[16px] text-canvas group-hover:block"
          >
            <path
              d="M4 4L16 16M16 4L4 16"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </svg>
        </button>
        <div className="shrink-0 px-[44px] pt-[94px] font-jp font-medium text-black lg:px-[41px]">
          <h2 className="min-h-[50px] w-[490px] max-w-[calc(100%-190px)] text-cardtitle leading-card">
            {work.name}
          </h2>
          <p className="mt-[7px] min-h-[152px] w-[490px] max-w-full whitespace-pre-line text-note leading-prose">
            {work.description ?? PLACEHOLDER_DESCRIPTION}
          </p>
        </div>
        <div className="absolute top-[100px] right-[39px] flex h-[50px] w-[165px] items-center justify-center rounded-[7px] bg-works font-en text-badge leading-card text-canvas lg:right-[42px]">
          {displayDate(work.date)}
        </div>
        {work.code && (
          <div className="absolute top-[168px] right-[42px] hidden h-[50px] w-[165px] items-center justify-center rounded-[7px] bg-about font-en text-badge leading-card text-canvas lg:flex">
            {work.code}
          </div>
        )}
        <div className="mx-[41px] mt-[12px] hidden h-px shrink-0 bg-black lg:block" />
        <div className="mx-[44px] mt-[60px] min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[44px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-[41px] lg:mt-[47px] lg:rounded-[15px]">
          {work.images.map((img) => (
            <img
              key={img}
              src={worksImage(img, { width: POPUP_WIDTH, quality: 80 })}
              srcSet={worksSrcSet(img, [741, 1120, 1482, 1600], 80)}
              sizes="741px"
              alt={work.name}
              className="block aspect-video w-full object-cover"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function WorksGrid({
  works,
  active,
  initialOpen,
  forceHover,
}: {
  works: Work[];
  active?: ("commercial" | "personal")[];
  initialOpen?: boolean;
  forceHover?: boolean;
}) {
  const [selected, setSelected] = useState<Work | null>(
    initialOpen ? (works[0] ?? null) : null,
  );

  return (
    <>
      <div className="mx-auto grid w-grid grid-cols-3">
        {works.map((w, i) => (
          <button
            type="button"
            key={w.id}
            onClick={() => setSelected(w)}
            hidden={
              active !== undefined &&
              w.category !== null &&
              !active.includes(w.category)
            }
            className="group relative block aspect-video cursor-pointer overflow-hidden text-left"
          >
            <img
              src={worksImage(w.images[0], { width: GRID_WIDTH })}
              srcSet={worksSrcSet(w.images[0], [400, 600, 800])}
              sizes="(min-width: 1280px) 399px, 33vw"
              alt={w.name}
              width={400}
              height={225}
              loading={i < EAGER_TILES ? "eager" : "lazy"}
              fetchPriority={i < PRIORITY_TILES ? "high" : undefined}
              decoding="async"
              className="h-full w-full object-cover"
            />
            <span
              className={`absolute inset-0 flex flex-col p-4 text-canvas ${
                forceHover
                  ? "opacity-100 backdrop-brightness-50"
                  : "opacity-0 group-hover:opacity-100 group-hover:backdrop-brightness-50"
              }`}
            >
              <span className="text-tab">{displayDate(w.date)}</span>
              <span className="text-body">{w.name}</span>
            </span>
          </button>
        ))}
      </div>
      {selected && <Popup work={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
