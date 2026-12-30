/**
 * 动态战绩 OG 图合成器：在 Worker 中原生解码预渲染底图与字形图集，
 * 逐像素合成「第 N 位」与「XX.Xs 完美通关」后重新编码 PNG。
 * 全程纯 JS + Web Streams 压缩，内存占用低、无 wasm，避免生产环境资源上限（1102）。
 */
import type { PublicCompletion } from "./types";
import { drawNickname } from "./og-nickname";
import { formatDuration } from "./constants";
import { OG_ATLAS_PNG_BASE64, OG_BASE_PNG_BASE64, OG_SPRITE_MANIFEST } from "./og-assets";
import { decodePng, encodePngRgb, type DecodedPng } from "./png";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface GlyphRect extends Rect {
  advance: number;
}

interface StyleSet {
  glyphs: Record<string, GlyphRect>;
  space: number;
  padX: number;
  baseline: number;
  height: number;
  ascent: number;
  descent: number;
}

interface SpriteManifest {
  atlas: { width: number; height: number };
  layout: {
    rankStartX: number;
    rankCenterY: number;
    rankBaseline72: number;
    rankMaxWidth: number;
    timeCenterX: number;
    timeBaselineY: number;
    placeholderRight: number;
  };
  rankSets: Record<"72" | "54", StyleSet>;
  time: StyleSet;
  badge: Rect & { centerX: number; centerY: number; logicalW: number; logicalH: number };
}

const MANIFEST = OG_SPRITE_MANIFEST as unknown as SpriteManifest;
const IMAGE_WIDTH = 1200;
const IMAGE_HEIGHT = 630;

function decodeBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

interface OgAssets {
  base: DecodedPng;
  atlas: DecodedPng;
}

let assetsPromise: Promise<OgAssets> | null = null;

function getAssets(): Promise<OgAssets> {
  if (!assetsPromise) {
    assetsPromise = (async () => {
      const [base, atlas] = await Promise.all([
        decodePng(decodeBase64(OG_BASE_PNG_BASE64)),
        decodePng(decodeBase64(OG_ATLAS_PNG_BASE64)),
      ]);
      return { base, atlas };
    })().catch((error) => {
      assetsPromise = null;
      throw error;
    });
  }
  return assetsPromise;
}

/** 将图集中的精灵按 source-over 混合到目标 RGBA 缓冲区。 */
function blit(dst: Uint8ClampedArray, atlas: DecodedPng, rect: Rect, dx: number, dy: number): void {
  const x0 = Math.max(0, dx);
  const y0 = Math.max(0, dy);
  const x1 = Math.min(IMAGE_WIDTH, dx + rect.w);
  const y1 = Math.min(IMAGE_HEIGHT, dy + rect.h);
  const src = atlas.data;
  const srcWidth = atlas.width;

  for (let y = y0; y < y1; y += 1) {
    const sy = y - dy + rect.y;
    let di = (y * IMAGE_WIDTH + x0) * 4;
    let si = (sy * srcWidth + (x0 - dx + rect.x)) * 4;
    for (let x = x0; x < x1; x += 1) {
      const alpha = src[si + 3];
      if (alpha === 255) {
        dst[di] = src[si];
        dst[di + 1] = src[si + 1];
        dst[di + 2] = src[si + 2];
        dst[di + 3] = 255;
      } else if (alpha !== 0) {
        const a = alpha / 255;
        const inv = 1 - a;
        dst[di] = Math.round(src[si] * a + dst[di] * inv);
        dst[di + 1] = Math.round(src[si + 1] * a + dst[di + 1] * inv);
        dst[di + 2] = Math.round(src[si + 2] * a + dst[di + 2] * inv);
        dst[di + 3] = 255;
      }
      di += 4;
      si += 4;
    }
  }
}

function measureSequence(set: StyleSet, text: string): number {
  let width = 0;
  for (const ch of text) {
    if (ch === " ") {
      width += set.space;
    } else {
      const glyph = set.glyphs[ch];
      if (!glyph) throw new Error(`Missing OG glyph: ${ch}`);
      width += glyph.advance;
    }
  }
  return width;
}

function drawSequence(
  dst: Uint8ClampedArray,
  atlas: DecodedPng,
  set: StyleSet,
  text: string,
  startX: number,
  baselineY: number,
): number {
  let cursor = startX;
  const dy = Math.round(baselineY - set.baseline);
  for (const ch of text) {
    if (ch === " ") {
      cursor += set.space;
      continue;
    }
    const glyph = set.glyphs[ch];
    if (!glyph) throw new Error(`Missing OG glyph: ${ch}`);
    blit(dst, atlas, glyph, Math.round(cursor - set.padX), dy);
    cursor += glyph.advance;
  }
  return cursor;
}

function composeRankOg(base: DecodedPng, atlas: DecodedPng, rank: number, durationMs: number): Uint8ClampedArray {
  const { layout, rankSets, time, badge } = MANIFEST;
  const out = new Uint8ClampedArray(base.data);

  if (!Number.isFinite(rank) || rank < 1) throw new RangeError(`Invalid rank: ${rank}`);
  const rankSequence = `第 ${Math.floor(rank)} 位`;

  let setKey: "72" | "54" = "72";
  let set = rankSets["72"];
  let groupWidth = measureSequence(set, rankSequence) + 16 + 4 + badge.logicalW + 6;
  if (groupWidth > layout.rankMaxWidth) {
    setKey = "54";
    set = rankSets["54"];
    groupWidth = measureSequence(set, rankSequence) + 16 + 4 + badge.logicalW + 6;
  }
  if (groupWidth > layout.rankMaxWidth + 12) {
    throw new RangeError(`Rank ${rank} is too large for the OG layout`);
  }

  const baseline = setKey === "72" ? layout.rankBaseline72 : layout.rankCenterY + (set.ascent - set.descent) / 2;
  const cursorAfterRank = drawSequence(out, atlas, set, rankSequence, layout.rankStartX, baseline);

  // 「12 颗全满」徽章（带 5° 旋转与硬投影的独立精灵）
  const badgeLeft = cursorAfterRank + 16 + 4;
  const badgeDx = Math.round(badgeLeft + badge.logicalW / 2 - badge.centerX);
  const badgeDy = Math.round(layout.rankCenterY - badge.centerY);
  blit(out, atlas, badge, badgeDx, badgeDy);

  // 通关用时贴纸文字：「XX.Xs 完美通关」整体在红底胶囊内居中
  const timeText = `${formatDuration(durationMs)} 完美通关`;
  const timeWidth = measureSequence(time, timeText);
  drawSequence(out, atlas, time, timeText, layout.timeCenterX - timeWidth / 2, layout.timeBaselineY);

  return out;
}

const pngCache = new Map<string, Uint8Array>();
const PNG_CACHE_LIMIT = 24;

/** 生成（并缓存）指定昵称、名次与用时的 1200×630 动态战绩 OG 图。 */
export async function renderRankOgPng({ rank, durationMs, nickname, shareCode }: PublicCompletion, origin: URL): Promise<Uint8Array> {
  const key = `${shareCode}:${rank}:${durationMs}:${nickname}`;
  const cached = pngCache.get(key);
  if (cached) return cached;

  const assets = await getAssets();
  const pixels = composeRankOg(assets.base, assets.atlas, rank, durationMs);
  try {
    await drawNickname(pixels, nickname, shareCode, origin);
  } catch (error) {
    console.error("OG nickname failed:", error);
    return encodePngRgb(assets.base.width, assets.base.height, pixels);
  }
  const png = await encodePngRgb(assets.base.width, assets.base.height, pixels);

  if (pngCache.size >= PNG_CACHE_LIMIT) {
    const oldest = pngCache.keys().next().value;
    if (oldest !== undefined) pngCache.delete(oldest);
  }
  pngCache.set(key, png);
  return png;
}
