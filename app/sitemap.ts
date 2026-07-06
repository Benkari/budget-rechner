import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const languages = { de: SITE_URL, en: `${SITE_URL}/en` };

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "yearly",
      priority: 1,
      alternates: { languages },
    },
    {
      url: `${SITE_URL}/en`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.8,
      alternates: { languages },
    },
  ];
}
