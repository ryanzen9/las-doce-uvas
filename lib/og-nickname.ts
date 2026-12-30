import { env } from "cloudflare:workers";

// 与 scripts/generate-og-nicknames.py 一致。每页 256 个字形，按需加载。
const WIDTH = 32;
const HEIGHT = 36;
const RECORD = 1 + WIDTH * HEIGHT;
const pages = new Map<number, Uint8Array>();

async function loadPage(origin: URL, page: number) {
  const cached = pages.get(page);
  if (cached) return cached;
  const url = new URL(`/og-font/${page.toString(16)}.bin`, origin);
  const response = await env.ASSETS.fetch(new Request(url));
  if (response.status === 404) return null;
  if (!response.ok || !response.body) throw new Error(`OG font: ${response.status}`);
  const stream = response.body.pipeThrough(new DecompressionStream("deflate"));
  const data = new Uint8Array(await new Response(stream).arrayBuffer());
  if (data.length !== RECORD * 256) throw new Error("Invalid OG font page");
  if (pages.size >= 32) pages.delete(pages.keys().next().value!);
  pages.set(page, data);
  return data;
}

export async function drawNickname(out: Uint8ClampedArray, nickname: string, origin: URL) {
  const codes = Array.from(nickname.replace(/[\uFE0E\uFE0F]/gu, ""), ch => ch.codePointAt(0)!);
  const needed = new Set(codes.map(cp => cp >> 8));
  const loaded = new Map(await Promise.all(Array.from(needed, async page =>
    [page, await loadPage(origin, page)] as const
  )));
  const glyphs = codes.map(cp => {
    const start = (cp & 255) * RECORD;
    return loaded.get(cp >> 8)?.subarray(start, start + RECORD);
  });
  if (!glyphs.some(g => g?.[0])) return;

  // 用底色清除原蓝色标语，保留左侧吉祥物。16 × 26px 可完整放入右栏。
  const stride = 1200 * 4;
  const pixels = new Uint32Array(out.buffer, out.byteOffset, out.length / 4);
  for (let y = 176; y < 212; y++) {
    const row = y * 1200;
    pixels.fill(pixels[row + 660], row + 661, row + 972);
  }
  const ink = [31, 90, 166];
  let left = 661;
  for (const glyph of glyphs) {
    if (!glyph?.[0]) {
      left += 12;
      continue;
    }
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const alpha = glyph[1 + y * WIDTH + x] / 255;
        if (!alpha) continue;
        const i = (176 + y) * stride + (left + x) * 4;
        for (let c = 0; c < 3; c++) out[i + c] += (ink[c] - out[i + c]) * alpha;
      }
    }
    left += glyph[0];
  }
}
