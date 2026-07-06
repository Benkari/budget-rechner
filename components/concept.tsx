import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";

export function Concept() {
  const t = useTranslations("concept");
  const steps = [
    { title: t("step1Title"), text: t("step1Text") },
    { title: t("step2Title"), text: t("step2Text") },
    { title: t("step3Title"), text: t("step3Text") },
  ];

  return (
    <section id="konzept" className="scroll-mt-20 px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("title")}
        </h2>

        <ol className="mt-10 grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <Card className="h-full">
                <CardContent className="flex h-full flex-col gap-3 p-6">
                  <span
                    aria-hidden
                    className="flex size-8 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background"
                  >
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-semibold tracking-tight">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {step.text}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>

        <p className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-xl border border-[#eda100]/40 bg-[#eda100]/8 px-4 py-3.5 text-sm leading-relaxed text-foreground/80">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-[#8a5d00]" />
          {t("disclaimer")}
        </p>
      </div>
    </section>
  );
}
