"use client";

import { useEffect, useState } from "react";
import { worksImage, worksSrcSet } from "@/lib/image";
import { GRID_WIDTH, POPUP_WIDTH, type Work, displayDate } from "@/lib/works";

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
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-canvas/60 md:items-center">
      <button
        type="button"
        aria-label="閉じる"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div className="relative flex h-[calc(100dvh-226*var(--u))] w-full flex-col overflow-hidden rounded-t-[44px] bg-white pb-[64px] md:h-[1166px] md:max-h-[calc(100dvh-80px)] md:w-[824px] md:max-w-[calc(100vw-76px)] md:rounded-[44px] lg:rounded-[15px]">
        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className="group absolute top-[20px] left-[20px] flex size-[32px] cursor-pointer items-center justify-center rounded-full bg-[#FF3B30] md:top-[28px] md:left-[28px] md:size-[40px]"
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
        <div className="shrink-0 px-[24px] pt-[62px] font-jp font-medium text-black md:px-[44px] md:pt-[94px] lg:px-[41px]">
          <div className="float-right ml-[16px] flex gap-[6px] md:absolute md:top-[100px] md:right-[39px] md:float-none md:ml-0 md:flex-col md:gap-[18px] lg:right-[42px]">
            <div className="flex h-[28px] shrink-0 items-center justify-center rounded-[5px] bg-works px-[10px] font-en text-[19px] leading-none text-canvas md:h-[50px] md:w-[165px] md:rounded-[7px] md:px-0 md:text-badge md:leading-card">
              {displayDate(work.date)}
            </div>
            {work.code && (
              <div className="flex h-[28px] shrink-0 items-center justify-center rounded-[5px] bg-about px-[10px] font-en text-[19px] leading-none text-canvas md:h-[50px] md:w-[165px] md:rounded-[7px] md:px-0 md:text-badge md:leading-card">
                {work.code}
              </div>
            )}
          </div>
          <h2 className="max-w-full text-[19px] leading-[28px] md:min-h-[50px] md:w-[490px] md:max-w-[calc(100%-190px)] md:text-cardtitle md:leading-card">
            {work.name}
          </h2>
          <p className="mt-[8px] max-w-full whitespace-pre-line text-[13px] leading-[22px] md:mt-[7px] md:min-h-[152px] md:w-[490px] md:text-note md:leading-prose">
            {work.description}
          </p>
        </div>
        <div className="mx-[24px] mt-[12px] h-px shrink-0 bg-black md:mx-[44px] lg:mx-[41px]" />
        <div className="mx-[24px] mt-[20px] min-h-0 flex-initial overflow-y-auto overscroll-none rounded-[44px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-[44px] md:mt-[60px] lg:mx-[41px] lg:mt-[47px] lg:rounded-[15px]">
          {work.images.map((img) => (
            <img
              key={img}
              src={worksImage(img, { width: POPUP_WIDTH, quality: 80 })}
              srcSet={worksSrcSet(img, [741, 1120, 1482, 1600], 80)}
              sizes="(min-width: 768px) 741px, 100vw"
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
      <div className="mx-auto grid w-full max-w-grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3">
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
              sizes="(min-width: 1196px) 399px, (min-width: 768px) 33vw, (min-width: 480px) 50vw, 100vw"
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
