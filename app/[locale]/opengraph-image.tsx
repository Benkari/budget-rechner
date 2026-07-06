import { ImageResponse } from "next/og";
import de from "@/messages/de.json";
import en from "@/messages/en.json";
import { getBudgetView } from "@/lib/data/budget-source";
import { formatBillionsValue } from "@/lib/calculations";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Wenn Österreichs Budget dein Gehalt wäre";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = locale === "en" ? en : de;
  const view = getBudgetView();
  const total = messages.units.billions.replace(
    "{value}",
    formatBillionsValue(view.officialTotalMio, locale),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#0b0b0b",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 44,
              height: 30,
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            <div style={{ flex: 1, backgroundColor: "#c8102e" }} />
            <div style={{ flex: 1, backgroundColor: "#ffffff" }} />
            <div style={{ flex: 1, backgroundColor: "#c8102e" }} />
          </div>
          <div style={{ fontSize: 28, color: "#c3c2b7" }}>
            {messages.meta.siteName}
          </div>
          <div
            style={{
              marginLeft: "auto",
              fontSize: 28,
              color: "#c3c2b7",
            }}
          >
            {total}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            fontSize: 76,
            fontWeight: 700,
            letterSpacing: -2,
            lineHeight: 1.1,
          }}
        >
          <div style={{ color: "#898781" }}>{messages.hero.titleLine1}</div>
          <div>{messages.hero.titleLine2}</div>
        </div>

        <div style={{ display: "flex", gap: 4, height: 40 }}>
          {view.categories.map((category) => (
            <div
              key={category.id}
              style={{
                flexGrow: category.share * 1000,
                backgroundColor: category.color,
                borderRadius: 4,
              }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
