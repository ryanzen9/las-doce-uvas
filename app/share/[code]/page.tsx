import { sharePath } from "@/lib/share-links";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { GrapeKingArt, TwelveGoldStars } from "@/components/Art";
import { BrandMark } from "@/components/BrandMark";
import { Bunting } from "@/components/Bunting";
import { GrapeMascot } from "@/components/GrapeMascot";
import { SharePageActions } from "@/components/SharePageActions";
import { StageTiles } from "@/components/StageChrome";
import { StatusPill } from "@/components/StatusPill";
import { SITE_NAME, formatDuration, formatRank } from "@/lib/constants";
import { getSharePageData } from "@/lib/db";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface SharePageProps {
  params: Promise<{ code: string }>;
}

/** 同一次请求内 generateMetadata 与页面组件复用同一份 D1 batch 查询结果。 */
const loadShareData = cache(getSharePageData);

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const { code } = await params;
  const { completion } = await loadShareData(code);
  if (!completion) {
    return {
      title: "这份喜报走丢了",
      description: "没有找到这份跨年喜报，快来挑战属于你的 12 颗幸运葡萄，抢下全球好运榜名次！",
      robots: { index: false, follow: true },
    };
  }
  const title = `${completion.nickname} 拿下全球第 ${completion.rank} 位！`;
  const description = `用时 ${formatDuration(completion.durationMs)} 完美通关，12 颗幸运青提全满！TA 在 2027 跨年吃葡萄全球完成榜位列第 ${completion.rank} 位，快来挑战你的跨年好运。`;
  const canonical = `/share/${completion.shareCode}`;
  const ogImage = sharePath(completion, true);
  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "zh_CN",
      url: sharePath(completion),
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: ogImage,
          type: "image/png",
          width: 1200,
          height: 630,
          alt: `${completion.nickname} 的跨年好运喜报：全球第 ${completion.rank} 位，${formatDuration(completion.durationMs)} 完美通关`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function SharePage({ params }: SharePageProps) {
  const { code } = await params;
  const { completion, totalPlayers: countedPlayers, recent } = await loadShareData(code);
  if (!completion) notFound();

  const siteUrl = await getSiteUrl();
  const rankText = formatRank(completion.rank);
  const durationText = formatDuration(completion.durationMs);
  const canonical = `${siteUrl}/share/${completion.shareCode}`;
  const totalPlayers = Math.max(countedPlayers, completion.rank);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${completion.nickname} 的跨年好运喜报 · 全球第 ${completion.rank} 位`,
    description: `用时 ${durationText} 完美通关 2027 跨年吃葡萄挑战，全球完成榜第 ${completion.rank} 位。`,
    url: canonical,
    inLanguage: "zh-CN",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: `${siteUrl}${sharePath(completion, true)}`,
      width: 1200,
      height: 630,
    },
    about: { "@type": "Game", name: "Las Doce Uvas · 跨年 12 颗幸运葡萄" },
  };

  return (
    <div className="share-page">
      <Bunting />
      <main className="share-stage">
        <StageTiles />
        <header className="share-topbar">
          <Link href="/" className="brand" aria-label="返回 Las Doce Uvas 首页">
            <BrandMark className="brand-mark" />
            <span className="brand-name">LAS 12 UVAS</span>
          </Link>
          <div className="topbar-pill">
            <StatusPill tone="gold" label="¡FELIZ AÑO 2027! · 跨年好运通关榜" />
          </div>
          <Link href="/?play=1" className="share-home-link">
            我也要玩 →
          </Link>
        </header>

        <section className="share-hero">
          <div className="result-card share-cert">
            <div className="result-stamp">{durationText} 完美通关</div>
            <div className="result-mascot left" aria-hidden="true">
              <GrapeMascot num={1} state="eaten" />
            </div>
            <div className="result-mascot right" aria-hidden="true">
              <GrapeMascot num={12} state="eaten" />
            </div>
            <div className="result-inner">
              <GrapeKingArt className="result-king" />
              <TwelveGoldStars className="result-stars" />
              <div className="result-label">2027 跨年吃葡萄全球完成榜</div>
              <div className="result-rank">{rankText}</div>
              <div className="share-nickname-pill">{completion.nickname}</div>
              <div className="result-blessing">十二个月好运已锁定 · ¡BUENA SUERTE!</div>
            </div>
          </div>

          <div className="share-info">
            <span className="share-kicker">CERTIFICADO DE BUENA SUERTE · 2027</span>
            <h1 className="share-title">
              {completion.nickname} 的跨年好运喜报
            </h1>
            <p className="share-desc">
              TA 在「跨年 12 颗幸运葡萄」挑战中以 <strong>{durationText}</strong> 完美通关，12 颗幸运青提一颗不落，拿下
              <strong> {rankText}</strong>！跟着太阳门 12 响钟声，每 3 秒吃下一颗青提，把十二个月的好运都吃进肚子里。
            </p>

            <div className="share-facts">
              <div className="fact">
                <span>通关名次</span>
                <strong>{rankText}</strong>
              </div>
              <div className="fact">
                <span>通关用时</span>
                <strong>{durationText}</strong>
              </div>
              <div className="fact">
                <span>幸运青提</span>
                <strong>12 / 12</strong>
              </div>
            </div>

            <SharePageActions completion={completion} />

            <div className="share-board-inline">
              <div className="share-board-head">
                <h2>全球完成榜 · 最新上榜</h2>
                <span>已有 {totalPlayers} 位完成者</span>
              </div>
              {recent.length > 0 ? (
                <ol className="board-list">
                  {recent.map((item) => (
                    <li key={item.shareCode} className={item.shareCode === completion.shareCode ? "is-me" : undefined}>
                      <span className="board-rank">#{item.rank}</span>
                      <span className="board-name">
                        {item.nickname}
                        {item.shareCode === completion.shareCode && <em>本页主角</em>}
                      </span>
                      <span className="board-time">{formatDuration(item.durationMs)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="board-empty">还没有人上榜，完成挑战即可拿下「全球第 1 位」！</p>
              )}
            </div>

            <Link href="/?play=1" className="festive-btn share-cta" data-tone="red">
              <span className="festive-btn-label">我也来挑战 · 抢跨年好运榜</span>
            </Link>
          </div>
        </section>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
