import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Reveal } from "@/components/reveal";
import { Link } from "@/i18n/navigation";

const CARDS = [
  { href: "/vergleich", key: "years", emoji: "📊" },
  { href: "/trends", key: "trends", emoji: "📈" },
  { href: "/laender", key: "countries", emoji: "🌍" },
] as const;

/** Teaser cards on the home page pointing to the comparison screens. */
export function ExploreMore() {
  const t = useTranslations("explore");

  return (
    <section className="mx-auto w-full max-w-5xl px-4 pb-24">
      <Reveal>
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("title")}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">{t("sub")}</p>
        </div>
      </Reveal>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {CARDS.map((card, index) => (
          <Reveal key={card.href} delay={index * 0.07}>
            <Link
              href={card.href}
              className="group flex h-full flex-col gap-3 rounded-3xl border border-border bg-card p-6 transition-colors hover:border-foreground/25"
            >
              <span aria-hidden className="text-2xl">
                {card.emoji}
              </span>
              <span className="text-base font-semibold tracking-tight">
                {t(`${card.key}.title`)}
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {t(`${card.key}.text`)}
              </span>
              <span className="mt-auto flex items-center gap-1.5 pt-2 text-sm font-medium">
                {t(`${card.key}.cta`)}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
