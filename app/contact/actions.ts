"use server";

const FORM_ENDPOINT =
  "https://docs.google.com/forms/d/e/1FAIpQLSeKZM6pn2yYzUnS4YFGEZh0US45NCnIKWIRDHAizz84bnTMGA/formResponse";

const ENTRIES = {
  company: "entry.186240590",
  name: "entry.325005267",
  email: "entry.487465057",
  subject: "entry.1759148641",
  body: "entry.428642830",
} as const;

const LABELS: Record<keyof typeof ENTRIES, string> = {
  company: "会社名/団体名",
  name: "お名前",
  email: "メールアドレス",
  subject: "件名",
  body: "本文",
};

export type ContactState = {
  status: "idle" | "sent" | "error";
  message?: string;
};

export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values = {} as Record<keyof typeof ENTRIES, string>;
  for (const field of Object.keys(ENTRIES) as (keyof typeof ENTRIES)[]) {
    values[field] = String(formData.get(field) ?? "").trim();
  }

  const missing = (Object.keys(ENTRIES) as (keyof typeof ENTRIES)[]).filter(
    (field) => values[field] === "",
  );
  if (missing.length > 0) {
    return {
      status: "error",
      message: `${missing.map((f) => LABELS[f]).join("・")}を入力してください。`,
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    return {
      status: "error",
      message: "メールアドレスの形式が正しくありません。",
    };
  }

  const body = new URLSearchParams();
  for (const field of Object.keys(ENTRIES) as (keyof typeof ENTRIES)[]) {
    body.set(ENTRIES[field], values[field]);
  }

  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: body.toString(),
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        status: "error",
        message:
          "送信に失敗しました。お手数ですが ismsx.jp@gmail.com までご連絡ください。",
      };
    }
  } catch {
    return {
      status: "error",
      message:
        "送信に失敗しました。お手数ですが ismsx.jp@gmail.com までご連絡ください。",
    };
  }

  return {
    status: "sent",
    message: "送信しました。数日以内に返信いたします。",
  };
}
