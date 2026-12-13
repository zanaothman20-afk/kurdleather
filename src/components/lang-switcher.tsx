"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LOCALES, type Locale } from "@/lib/i18n";
import { setLocaleAction } from "@/app/locale-action";

export function LangSwitcher({ locale, dark = false }: { locale: Locale; dark?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function pick(next: Locale) {
    if (next === locale) return;
    start(async () => {
      await setLocaleAction(next);
      router.refresh();
    });
  }

  return (
    <div
      className={`inline-flex items-center rounded-xl p-0.5 text-[11px] font-extrabold ${
        dark ? "border border-leather-700 bg-white/10" : "border border-leather-200 bg-leather-100"
      } ${pending ? "opacity-60" : ""}`}
      role="group"
      aria-label="Language"
    >
      {LOCALES.map((l) => {
        const active = l.code === locale;
        return (
          <button
            key={l.code}
            type="button"
            disabled={pending}
            onClick={() => pick(l.code)}
            className={`rounded-lg px-2 py-1 transition ${
              active
                ? "leather-dark text-amber-300 shadow-sm"
                : dark
                  ? "text-leather-200 hover:text-white"
                  : "text-leather-800 hover:text-leather-950"
            }`}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
