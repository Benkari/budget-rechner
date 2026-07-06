import { useTranslations } from "next-intl";
import { AustriaChip } from "@/components/austria-chip";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { MainNav } from "@/components/main-nav";
import { Link } from "@/i18n/navigation";

export function SiteHeader() {
  const t = useTranslations("header");

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-2 px-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight"
        >
          <AustriaChip />
          <span className="hidden md:inline">{t("wordmark")}</span>
        </Link>
        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <MainNav />
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}
