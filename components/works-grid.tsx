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
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-canvas/60">
      <button
        type="button"
        aria-label="閉じる"
        onClick={onClose}
        className="fixed inset-0 cursor-default"
      />
      <div className="relative mx-auto mt-[271px] mb-[80px] w-[824px] max-w-[calc(100vw-76px)] rounded-[44px] bg-white pb-[64px] lg:mt-[276px] lg:rounded-[15px]">
        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className="absolute top-[13px] left-[16px] size-[60px] cursor-pointer rounded-full bg-[#FB7D7D] lg:hidden"
        />
        <div className="px-[44px] pt-[94px] font-jp font-medium text-black lg:px-[41px]">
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
        <div className="mx-[41px] mt-[12px] hidden h-px bg-black lg:block" />
        <div className="mx-[44px] mt-[60px] lg:mx-[41px] lg:mt-[47px]">
          {work.images.map((img) => (
            <img
              key={img}
              src={worksImage(img, { width: POPUP_WIDTH, quality: 80 })}
              srcSet={worksSrcSet(img, [741, 1120, 1482, 1600], 80)}
              sizes="741px"
              alt={work.name}
              className="block aspect-video w-full rounded-[43px] object-cover lg:rounded-none"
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
