import credits from "@/content/credits.json";
import Noise from "@/components/noise";
import PageHeader from "@/components/page-header";

const SECTIONS: { key: keyof typeof credits; label: string }[] = [
  { key: "works", label: "works" },
  { key: "lectures", label: "LECTURES" },
  { key: "self", label: "SELF PRODUCED" },
];

function formatDate(date: string | null) {
  return date ? date.replace("-", "/") : null;
}

export const dynamic = "force-dynamic";

export default function About() {
  return (
    <>
      <Noise />
      <main>
        <PageHeader title="about" current="about" accent="about" curve="about" />
        <div className="mx-auto w-column max-w-[calc(100vw-40px)] pb-[120px]">
          <img
            src="/img/about/about_hd.avif"
            alt="isshin"
            width={1920}
            height={1080}
            className="aspect-[655/328] w-full object-cover"
          />
          <div className="mt-[67px] text-body leading-prose tracking-body">
            <p className="text-lead tracking-lead text-contact">
              いっしん / 田中一臣 (isshin tanaka)
              <br />
              motion graphics designer
            </p>
            <p className="mt-[30px]">
              小学生の頃から映像制作を始め、2018年より個人事業主。
              <br className="max-column:hidden" />
              抽象図形を交えたモーショングラフィックス作品を主に制作。
              <br className="max-column:hidden" />
              自主制作を軸に、TVCM演出なども手がける。
            </p>
            <p className="mt-[60px]">
              主な制作実績では、NHKスペシャル、日テレ、テレ朝番組などのオープニング、
              <br className="max-column:hidden" />
              Twitter・富士フィルム・NTTドコモなどのプロモーション映像。
            </p>
            <p className="mt-[60px]">映像作家100人2021〜2026連続選出。</p>
            <p className="mt-[30px]">
              愛工大名電高校 情報デザイン部(AMIDC) 卒業
              <br />
              名古屋学芸大学 映像メディア学科 卒業
            </p>
            <p className="mt-[60px]">
              お仕事のご相談は ismsx.jp@gmail.com、
              <br className="max-column:hidden" />
              またはContactまでお願いいたします。
            </p>
          </div>

          {SECTIONS.map(({ key, label }) => (
            <section key={key} className="mt-[120px]">
              <h2 className="text-center font-en text-body leading-prose text-contact">
                {label}
              </h2>
              <ul className="mt-[30px] text-credit leading-prose tracking-credit">
                {credits[key].map((c) => (
                  <li key={`${c.date}-${c.text}`}>
                    {formatDate(c.date) && (
                      <span className="font-en">{formatDate(c.date)}　</span>
                    )}
                    {c.text}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
