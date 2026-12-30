import type { MetadataRoute } from "next";
import { getHomeStats } from "@/lib/db";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [siteUrl, stats] = await Promise.all([getSiteUrl(), getHomeStats(500)]);
  const now = new Date();

  const shareEntries: MetadataRoute.Sitemap = stats.recent.map((item) => {
    const lastModified = new Date(item.createdAt);
    return {
      url: `${siteUrl}/share/${item.shareCode}`,
      lastModified: Number.isNaN(lastModified.getTime()) ? now : lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    };
  });

  return [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    ...shareEntries,
  ];
}
