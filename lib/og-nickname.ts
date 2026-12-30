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

// 在字形蒙版上做双线性采样，避免小号分享码的细笔画断开。
function sampleAlpha(glyph: Uint8Array, x: number, y: number): number {
  const col = Math.floor(x);
  const row = Math.floor(y);
  const dx = x - col;
  const dy = y - row;
  const i = 1 + row * WIDTH + col;
  const top = glyph[i] * (1 - dx) + glyph[i + 1] * dx;
  const bottom = glyph[i + WIDTH] * (1 - dx) + glyph[i + WIDTH + 1] * dx;
  return (top * (1 - dy) + bottom * dy) / 255;
}

export async function drawNickname(out: Uint8ClampedArray, nickname: string, shareCode: string, origin: URL) {
  const codes = Array.from(nickname.replace(/[\uFE0E\uFE0F]/gu, ""), ch => ch.codePointAt(0)!);
  const needed = new Set([0, ...codes.map(cp => cp >> 8)]);
  const loaded = new Map(await Promise.all(Array.from(needed, async page =>
    [page, await loadPage(origin, page)] as const
  )));
  function glyphFor(cp: number) {
    const start = (cp & 255) * RECORD;
    return loaded.get(cp >> 8)?.subarray(start, start + RECORD);
  }
  const name = codes.map(glyphFor);
  const tag = Array.from(`#${shareCode}`, ch => glyphFor(ch.codePointAt(0)!));
  if (!tag.every(g => g?.[0])) return;

  // 右栏 420px。先为分享码留位，长昵称等比缩小。
  type Glyph = Uint8Array | undefined;
  const width = (run: Glyph[]) => run.reduce((sum, glyph) => sum + (glyph?.[0] || 12), 0);
  const tagScale = 0.69;
  const nameScale = Math.min(1, (420 - 10 - width(tag) * tagScale) / Math.max(1, width(name)));
  const pixels = new Uint32Array(out.buffer, out.byteOffset, out.length / 4);
  for (let y = 176; y < 212; y++) {
    const row = y * 1200;
    pixels.fill(pixels[row + 660], row + 661, row + 972);
  }

  let left = 661;
  function drawRun(run: Glyph[], scale: number, ink: number[]) {
    const top = Math.round(204 - 28 * scale);
    for (const glyph of run) {
      if (glyph?.[0]) {
        for (let y = 0; y < (HEIGHT - 1) * scale; y++) {
          for (let x = 0; x < (WIDTH - 1) * scale; x++) {
            const alpha = sampleAlpha(glyph, x / scale, y / scale);
            if (!alpha) continue;
            const i = ((top + y) * 1200 + Math.round(left) + x) * 4;
            for (let c = 0; c < 3; c++) out[i + c] += (ink[c] - out[i + c]) * alpha;
          }
        }
      }
      left += (glyph?.[0] || 12) * scale;
    }
  }
  drawRun(name, nameScale, [31, 90, 166]);
  left += 10;
  drawRun(tag, tagScale, [107, 132, 158]);
}
