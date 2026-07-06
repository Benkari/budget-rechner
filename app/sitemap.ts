import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const PATHS = ["", "/vergleich", "/trends", "/laender"];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return PATHS.flatMap((path) => {
    const languages = { de: `${SITE_URL}${path}`, en: `${SITE_URL}/en${path}` };
    return [
      {
        url: `${SITE_URL}${path}`,
        lastModified,
        changeFrequency: "yearly" as const,
        priority: path === "" ? 1 : 0.7,
        alternates: { languages },
      },
      {
        url: `${SITE_URL}/en${path}`,
        lastModified,
        changeFrequency: "yearly" as const,
        priority: path === "" ? 0.8 : 0.6,
        alternates: { languages },
      },
    ];
  });
}
