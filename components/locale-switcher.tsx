"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const outro = locale === "pt" ? "en" : "pt";

  return (
    <button
      type="button"
      lang={outro}
      onClick={() => router.replace(pathname, { locale: outro })}
      className="min-h-11 rounded-full px-3 text-base font-medium ring-2 ring-inset ring-white/35 transition hover:bg-white hover:text-zinc-900 active:scale-95"
    >
      {outro === "en" ? "English" : "Português"}
    </button>
  );
}
