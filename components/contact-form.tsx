"use client";

import { useActionState } from "react";
import { type ContactState, submitContact } from "@/app/contact/actions";

const FIELDS = [
  { label: "会社名/団体名*", name: "company", type: "text" },
  { label: "お名前*", name: "name", type: "text" },
  { label: "メールアドレス*", name: "email", type: "email" },
  { label: "件名*", name: "subject", type: "text" },
];

const INITIAL: ContactState = { status: "idle" };

export default function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, INITIAL);

  return (
    <form
      action={action}
      className="mt-[32px] rounded-[44px] bg-white px-[24px] py-[46px] column:px-[38px] lg:rounded-[15px]"
    >
      {FIELDS.map((f) => (
        <label key={f.name} className="mb-[24px] block">
          <span className="block">{f.label}</span>
          <input
            name={f.name}
            type={f.type}
            required
            className="mt-[8px] h-[38px] w-full rounded-[7px] bg-black/5 px-[12px]"
          />
        </label>
      ))}
      <label className="block">
        <span className="block">本文*</span>
        <textarea
          name="body"
          required
          className="mt-[8px] h-[110px] w-full rounded-[7px] bg-black/5 px-[12px] py-[8px]"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="mt-[32px] h-[30px] w-[100px] rounded-[7px] bg-contact text-canvas disabled:opacity-60"
      >
        {pending ? "送信中" : "送信"}
      </button>
      {state.message && (
        <p
          aria-live="polite"
          className={`mt-[16px] text-note ${
            state.status === "error" ? "text-contact" : ""
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
