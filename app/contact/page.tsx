import ContactForm from "@/components/contact-form";
import Noise from "@/components/noise";
import PageHeader from "@/components/page-header";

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
        <div className="mx-auto w-column max-w-[calc(100vw-40px)] pb-[120px] text-body leading-prose tracking-body">
          <p>
            お仕事のご相談・お問い合わせ等は以下フォームよりお願いいたします。
            <br className="max-column:hidden" />
            ismsx.jp@gmail.comまで直接メールでもお問い合わせ可能です。
            <br className="max-column:hidden" />
            概ね1〜2日以内に返信いたします。
          </p>
          <p className="mt-[30px]">
            制作のご依頼の場合は、スケジュール・ご予算を含めて頂けますと、
            <br className="max-column:hidden" />
            後の進行がスムーズです。
          </p>
          <div className="relative mt-[46px] rounded-[44px] bg-white p-[24px] max-column:pr-[96px] lg:rounded-[15px]">
            【2025/7/4現在】
            <br />
            現在、8月以降は比較的スケジュールに余裕があります。
            <br className="max-column:hidden" />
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
          <ContactForm />
        </div>
      </main>
    </>
  );
}
