import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: getSiteUrl(),
      lastModified: "2026-11-07",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${getSiteUrl()}/rates`,
      lastModified: "2026-12-28",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${getSiteUrl()}/book`,
      lastModified: "2026-12-28",
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}
