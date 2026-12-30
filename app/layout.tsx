import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SITE_DESCRIPTION, SITE_NAME as SITE_TITLE } from "@/lib/constants";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#C8232C",
};

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = await getSiteUrl();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${SITE_TITLE}｜听钟吃葡萄，抢全球好运榜`,
      template: `%s｜${SITE_TITLE}`,
    },
    description: SITE_DESCRIPTION,
    applicationName: SITE_TITLE,
    keywords: [
      "Las Doce Uvas",
      "十二颗葡萄",
      "跨年游戏",
      "2027 跨年",
      "西班牙跨年传统",
      "太阳门",
      "Nochevieja",
      "吃葡萄挑战",
      "全球完成榜",
      "社交游戏",
    ],
    authors: [{ name: "Las Doce Uvas" }],
    creator: "Las Doce Uvas",
    category: "games",
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "zh_CN",
      url: "/",
      siteName: SITE_TITLE,
      title: "跨年 12 颗幸运葡萄 · 听钟吃葡萄，抢全球好运榜",
      description:
        "跟着太阳门 12 响钟声，每 3 秒吃一颗幸运青提！免登录抢全球完成榜，解锁专属喜报、动态 OG 卡片与高清海报。",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "Las Doce Uvas · 跨年 12 颗幸运葡萄：听钟吃葡萄，抢好运榜",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "跨年 12 颗幸运葡萄 · 听钟吃葡萄，抢全球好运榜",
      description: "12 响钟声，12 颗青提，12 个月好运。来抢你的 2027 全球好运榜名次！",
      images: ["/og-image.png"],
    },
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      shortcut: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head>
        {/* 明确声明仅浅色主题，并关闭 Dark Reader 类强制暗色转换，保证 iOS 内置浏览器中也呈现设计稿配色 */}
        <meta name="color-scheme" content="only light" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="darkreader-lock" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Plus+Jakarta+Sans:ital,wght@0,500..800;1,500..700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
