import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/constants";
import { getHomeStats } from "@/lib/db";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default async function HomePage() {
  const [stats, siteUrl] = await Promise.all([getHomeStats(6), getSiteUrl()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["WebApplication", "Game"],
    name: SITE_NAME,
    url: siteUrl,
    description: SITE_DESCRIPTION,
    applicationCategory: "GameApplication",
    genre: ["Casual", "Social Game"],
    gamePlatform: ["Web Browser"],
    operatingSystem: "Web",
    browserRequirements: "Requires JavaScript and Web Audio API",
    inLanguage: "zh-CN",
    isFamilyFriendly: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
    image: `${siteUrl}/og-image.png`,
    screenshot: `${siteUrl}/og-image.png`,
    featureList: [
      "真实跨年零点倒计时",
      "3 秒一响 12 颗幸运青提节奏挑战",
      "免登录全球完成榜（Cloudflare D1）",
      "动态 OG 喜报分享卡片与高清海报",
    ],
  };

  return (
    <>
      <h1 className="sr-only">Las Doce Uvas · 跨年 12 颗幸运葡萄 — 听钟吃葡萄，抢 2027 全球好运榜</h1>
      <GameShell initialStats={stats} />
      <script
        type="application/ld+json"
        // 防止 JSON 中出现 </script> 注入
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
