import { ExternalLink } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { AustriaChip } from "@/components/austria-chip";
import { getBudgetView } from "@/lib/data/budget-source";

const BMF_BUDGET_URL = "https://www.bmf.gv.at/themen/budget/budget-2025-2026.html";
const GITHUB_URL = "https://github.com/Benkari";

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.05-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.24-3.23-.12-.3-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.77.84 1.24 1.92 1.24 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.81 1.1.81 2.22 0 1.6-.01 2.9-.01 3.29 0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63.5 12 .5Z" />
    </svg>
  );
}

export function SiteFooter() {
  const t = useTranslations("footer");
  const tHeader = useTranslations("header");
  const format = useFormatter();
  const view = getBudgetView();

  const links = [
    { label: t("lawLinkLabel"), href: view.source.lawUrl },
    { label: t("docLinkLabel"), href: view.source.documentUrl },
    { label: t("bmfLinkLabel"), href: BMF_BUDGET_URL },
  ];

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold tracking-tight">{t("dataTitle")}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("dataText")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("retrieved", {
                date: format.dateTime(new Date(view.source.retrievedOn), {
                  dateStyle: "long",
                }),
              })}
            </p>
          </div>
          <nav aria-label={t("dataTitle")} className="flex flex-col gap-2.5 text-sm">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1.5 text-foreground/80 underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/40"
              >
                {link.label}
                <ExternalLink aria-hidden className="size-3.5 text-muted-foreground" />
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <AustriaChip className="h-3 w-4" />
              {tHeader("wordmark")}
            </p>
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
              <span>{t("credit")}</span>
              <span aria-hidden className="text-border">·</span>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-foreground/80 transition-colors hover:text-foreground"
              >
                <GithubMark className="size-3.5" />
                {t("githubLabel")}
              </a>
            </p>
          </div>
          <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
            {t("disclaimer")}
          </p>
        </div>
      </div>
    </footer>
  );
}
