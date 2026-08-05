import Nav from "@/components/nav";
import {
  HEADER_BOX,
  headerCurve,
  headerCurveAnchors,
  headerKeepOut,
  type HeaderCurveKey,
} from "@/lib/header-curve";

const PAGES: { key: HeaderCurveKey; accent: string; stroke: string }[] = [
  { key: "works", accent: "text-works", stroke: "#909326" },
  { key: "about", accent: "text-about", stroke: "#35a4bc" },
  { key: "contact", accent: "text-contact", stroke: "#ef3352" },
];

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function CurvePreview() {
  return (
    <main className="py-[40px]">
      <p className="mx-auto w-column pb-[20px] text-body tracking-body">
        seed 別のランダム生成。赤い枠は侵入禁止領域（タイトル・ナビ・タブ）。
        右端は現在ページのナビ項目に向かう。
      </p>
      {PAGES.map(({ key, accent, stroke }) => {
        const anchors = headerCurveAnchors(key);
        return (
          <div key={key}>
            {SEEDS.map((seed) => (
              <section key={seed} className="mx-auto w-column">
                <p className="text-note text-ink/60">
                  {key} — seed {seed}
                </p>
                <div className="relative h-[226px] w-column">
                  <div className="absolute top-[46px] right-0">
                    <Nav current={key} />
                  </div>
                  <svg
                    aria-hidden
                    viewBox={`0 0 ${HEADER_BOX.width} ${HEADER_BOX.height}`}
                    fill="none"
                    className="absolute inset-0 overflow-visible"
                  >
                    {headerKeepOut(key).map((r, i) => (
                      <rect
                        key={i}
                        x={r.x0}
                        y={r.y0}
                        width={r.x1 - r.x0}
                        height={r.y1 - r.y0}
                        stroke="#ef3352"
                        strokeOpacity={0.35}
                        strokeWidth={1}
                      />
                    ))}
                    <path
                      d={headerCurve(key, seed)}
                      stroke={stroke}
                      strokeWidth={3}
                    />
                    <circle
                      cx={anchors.from[0]}
                      cy={anchors.from[1]}
                      r={3}
                      fill={stroke}
                    />
                    <circle
                      cx={anchors.to[0]}
                      cy={anchors.to[1]}
                      r={3}
                      fill={stroke}
                    />
                  </svg>
                  <h1
                    className={`absolute top-[99px] left-0 text-title leading-none ${accent}`}
                  >
                    {key}
                  </h1>
                </div>
              </section>
            ))}
          </div>
        );
      })}
    </main>
  );
}
