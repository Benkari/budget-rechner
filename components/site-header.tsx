import { useTranslations } from "next-intl";
import { AustriaChip } from "@/components/austria-chip";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Link } from "@/i18n/navigation";

export function SiteHeader() {
  const t = useTranslations("header");

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight"
        >
          <AustriaChip />
          {t("wordmark")}
        </Link>
        <LocaleSwitcher />
      </div>
    </header>
  );
}
