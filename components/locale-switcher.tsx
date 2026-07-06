"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("header");

  return (
    <nav
      aria-label={t("languageLabel")}
      className="flex items-center gap-0.5 rounded-full border border-border bg-card p-0.5"
    >
      {routing.locales.map((candidate) => (
        <Link
          key={candidate}
          href={pathname}
          locale={candidate}
          aria-current={candidate === locale ? "page" : undefined}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide uppercase transition-colors",
            candidate === locale
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {candidate}
        </Link>
      ))}
    </nav>
  );
}
