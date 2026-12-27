"use client";

import type { ReactNode } from "react";

import { LOCALES, type Locale, locale, setLocale, t } from "@/i18n";

export default function AuthLayout({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <div className="absolute end-4 top-4 z-10">
        <select
          aria-label={t("Language")}
          className="h-9 max-w-full rounded-md border bg-background px-2 text-sm"
          value={locale}
          onChange={(event) => setLocale(event.currentTarget.value as Locale)}
        >
          {LOCALES.map(({ code, label }) => (
            <option key={code} value={code} lang={code === "en" ? "en-US" : code}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {children}
    </>
  );
}
