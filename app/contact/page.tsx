import Noise from "@/components/noise";
import PageHeader from "@/components/page-header";

const FIELDS = [
  { label: "会社名/団体名*", name: "company", type: "text" },
  { label: "お名前*", name: "name", type: "text" },
  { label: "メールアドレス*", name: "email", type: "email" },
  { label: "件名*", name: "subject", type: "text" },
];

export const dynamic = "force-dynamic";

export default function Contact() {
  return (
    <>
      <Noise />
      <main>
        <PageHeader
          title="contact"
          current="contact"
          accent="contact"
          curve="contact"
        />
        <div className="mx-auto w-column pb-[120px] text-body leading-prose tracking-body">
          <p>
            お仕事のご相談・お問い合わせ等は以下フォームよりお願いいたします。
            <br />
            ismsx.jp@gmail.comまで直接メールでもお問い合わせ可能です。
            <br />
            概ね1〜2日以内に返信いたします。
          </p>
          <p className="mt-[30px]">
            制作のご依頼の場合は、スケジュール・ご予算を含めて頂けますと、
            <br />
            後の進行がスムーズです。
          </p>
          <div className="relative mt-[46px] bg-white p-[24px]">
            【2025/7/4現在】
            <br />
            現在、8月以降は比較的スケジュールに余裕があります。
            <br />
            何でもお気軽にご相談くださいませ。
            <img
              src="/img/burst.svg"
              alt=""
              aria-hidden
              width={55}
              height={55}
              className="absolute top-1/2 right-[31.1px] -translate-y-1/2"
            />
          </div>
          <form className="mt-[32px] bg-white px-[38px] py-[46px]">
            {FIELDS.map((f) => (
              <label key={f.name} className="mb-[24px] block">
                <span className="block">{f.label}</span>
                <input
                  name={f.name}
                  type={f.type}
                  className="mt-[8px] h-[38px] w-full bg-black/5 px-[12px]"
                />
              </label>
            ))}
            <label className="block">
              <span className="block">本文*</span>
              <textarea
                name="body"
                className="mt-[8px] h-[110px] w-full bg-black/5 px-[12px] py-[8px]"
              />
            </label>
            <button
              type="submit"
              className="mt-[32px] h-[30px] w-[100px] bg-contact text-canvas"
            >
              送信
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
