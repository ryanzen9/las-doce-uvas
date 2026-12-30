/**
 * 生成动态 OG 图所需的静态底图与字形精灵图集（可选的开发脚本）。
 *
 * 运行：node scripts/generate-og-assets.mjs
 * 依赖：本机 Google Chrome + npx 缓存中的 playwright-core（或通过 PLAYWRIGHT_CORE 指定路径）。
 *
 * 产物：lib/og-assets.ts（内嵌 base.png / atlas.png 的 base64 与精灵布局清单），
 * 供 lib/og-compose.ts 在 Worker 中原生合成动态名次与通关用时，无需 @vercel/og / wasm。
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { ogRankStaticSvg, logoGoldSvg, starSvg, C } from "../lib/art-svg.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function resolvePlaywrightCore() {
  const entryPoint = (dir) => {
    const esm = path.join(dir, "index.mjs");
    if (fs.existsSync(esm)) return esm;
    const cjs = path.join(dir, "index.js");
    return fs.existsSync(cjs) ? cjs : null;
  };
  if (process.env.PLAYWRIGHT_CORE) {
    const resolved = entryPoint(process.env.PLAYWRIGHT_CORE);
    if (resolved) return resolved;
    return process.env.PLAYWRIGHT_CORE;
  }
  const npxDir = path.join(os.homedir(), ".npm", "_npx");
  if (fs.existsSync(npxDir)) {
    for (const entry of fs.readdirSync(npxDir)) {
      const candidate = path.join(npxDir, entry, "node_modules", "playwright-core");
      const resolved = fs.existsSync(candidate) ? entryPoint(candidate) : null;
      if (resolved) return resolved;
    }
  }
  return "playwright-core";
}

function resolveChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? undefined;
}

const dataUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;

const bgUri = dataUri(ogRankStaticSvg());
const logoUri = dataUri(logoGoldSvg());
const starCreamUri = dataUri(starSvg(C.surface));
const starAccentUri = dataUri(starSvg(C.accent));

const TEMPLATE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Noto+Sans+SC:wght@700;900&display=swap">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; background: ${C.ground}; }
  body { position: relative; font-family: "Fredoka", "Noto Sans SC", sans-serif; color: ${C.ink}; -webkit-font-smoothing: antialiased; }
  img.bg { position: absolute; left: 0; top: 0; width: 1200px; height: 630px; display: block; }
  .abs { position: absolute; }
  .campeon-wrap { left: 210px; top: 214px; width: 260px; display: flex; justify-content: center; }
  .campeon { display: inline-flex; align-items: center; justify-content: center; padding: 4px 16px; border-radius: 999px; background: ${C.accent}; border: 3px solid ${C.ink}; box-shadow: 0 3px 0 ${C.ink}; font-size: 16px; font-weight: 700; letter-spacing: .5px; line-height: 1.2; transform: rotate(-4deg); white-space: nowrap; }
  .mascot-badge { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 999px; border: 2.5px solid ${C.ink}; background: ${C.grape}; color: ${C.surface}; font-size: 13px; font-weight: 700; line-height: 1; box-shadow: 0 2px 0 ${C.ink}; }
  .time-wrap { left: 118px; top: 465px; width: 444px; display: flex; justify-content: center; }
  .time-pill { display: inline-flex; align-items: center; justify-content: center; height: 51px; padding: 0 24px; background: ${C.primary}; color: ${C.surface}; border: 3.5px solid ${C.ink}; border-radius: 999px; box-shadow: 0 5px 0 ${C.ink}; font-size: 20px; font-weight: 700; letter-spacing: .4px; white-space: nowrap; transform: rotate(-2deg); }
  .time-text { visibility: hidden; line-height: 1.2; position: relative; }
  .right { left: 618px; top: 0; width: 464px; height: 630px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 16px; }
  .pill { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 24px; min-height: 44px; border-radius: 999px; border: 3px solid ${C.ink}; box-shadow: 0 4px 0 ${C.ink}; background: ${C.accent}; color: ${C.ink}; font-size: 16px; font-weight: 700; line-height: 1.2; letter-spacing: .3px; white-space: nowrap; }
  .pill img { width: 18px; height: 18px; display: block; flex-shrink: 0; }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand img { width: 36px; height: 36px; display: block; }
  .brand span { font-size: 20px; font-weight: 700; color: ${C.secondary}; letter-spacing: .6px; white-space: nowrap; }
  .headline { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
  .headline-title { font-family: "Noto Sans SC", sans-serif; font-size: 44px; font-weight: 900; line-height: 1.12; color: ${C.ink}; letter-spacing: .5px; white-space: nowrap; text-shadow: 0 3px 0 ${C.accentLight}; }
  .rank-row { display: flex; align-items: center; gap: 16px; margin-top: 2px; height: 79.2px; }
  .rank-placeholder { display: flex; align-items: center; gap: 16px; visibility: hidden; }
  .rank-text { font-size: 72px; font-weight: 700; line-height: 1.1; letter-spacing: .6px; white-space: nowrap; color: ${C.primary}; -webkit-text-stroke: 3.6px ${C.ink}; paint-order: stroke fill; text-shadow: 0 5.04px 0 ${C.ink}; }
  .badge-green { display: inline-flex; align-items: center; justify-content: center; padding: 8px 16px; background: ${C.grape}; color: ${C.surface}; border: 3px solid ${C.ink}; border-radius: 20px; box-shadow: 0 4px 0 ${C.ink}; transform: rotate(5deg); font-size: 20px; font-weight: 700; line-height: 1.1; white-space: nowrap; flex-shrink: 0; margin-left: 4px; }
  .info-pill { display: inline-flex; align-items: center; gap: 12px; padding: 10px 22px; background: ${C.surfaceWarm}; border: 3px solid ${C.ink}; border-radius: 999px; box-shadow: 0 4px 0 ${C.ink}; font-size: 20px; font-weight: 700; line-height: 1.2; white-space: nowrap; }
  .info-pill img { width: 14px; height: 14px; display: block; }
  .cta { display: inline-flex; align-items: center; justify-content: center; min-width: 260px; height: 68px; padding: 0 32px; margin-top: 4px; border-radius: 999px; border: 4px solid ${C.ink}; box-shadow: 0 6px 0 ${C.ink}; background: ${C.primary}; color: ${C.surface}; font-size: 26px; font-weight: 700; line-height: 1; letter-spacing: .5px; white-space: nowrap; position: relative; }
  .cta::before { content: ""; position: absolute; top: 6px; left: 24px; right: 24px; height: 12px; border-radius: 999px; background: rgba(255,255,255,.28); }
  .cta span { position: relative; }
  .probe { display: inline-block; width: 1px; height: 1px; vertical-align: baseline; }
</style>
</head>
<body>
  <img class="bg" src="${bgUri}" alt="">

  <div class="abs campeon-wrap"><div class="campeon">¡CAMPEÓN!</div></div>
  <div class="abs mascot-badge" style="left:175px;top:487px;">1</div>
  <div class="abs mascot-badge" style="left:532px;top:493px;">12</div>

  <div class="abs time-wrap">
    <div class="time-pill" id="timePill">
      <span class="time-text" id="timeText">00.0s 完美通关<span class="probe" id="timeProbe"></span></span>
    </div>
  </div>

  <div class="abs right">
    <div class="pill">
      <img src="${starCreamUri}" alt=""><span>¡FELIZ AÑO 2027! · 跨年好运通关榜</span><img src="${starCreamUri}" alt="">
    </div>
    <div class="brand">
      <img src="${logoUri}" alt=""><span>LAS 12 UVAS · 跨年吃葡萄</span>
    </div>
    <div class="headline">
      <div class="headline-title">跨年吃葡萄全球完成榜</div>
      <div class="rank-row" id="rankRow">
        <div class="rank-placeholder" id="rankPlaceholder">
          <span class="rank-text">第 128 位<span class="probe" id="rankProbe"></span></span>
          <span class="badge-green">12 颗全满</span>
        </div>
      </div>
    </div>
    <div class="info-pill">
      <img src="${starAccentUri}" alt=""><span>¡Que se cumplan tus deseos!</span><img src="${starAccentUri}" alt="">
    </div>
    <div class="cta"><span>葡萄我吃完了，好运分你一半</span></div>
  </div>
</body>
</html>`;

async function main() {
  const { chromium } = await import(resolvePlaywrightCore());
  const browser = await chromium.launch({ executablePath: resolveChrome(), headless: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  page.on("console", (msg) => {
    if (msg.type() === "error") console.error("[page]", msg.text());
  });
  await page.setContent(TEMPLATE_HTML, { waitUntil: "networkidle" });

  // 加载精灵与模板需要的字体字重
  await page.evaluate(async () => {
    const loads = [
      document.fonts.load('700 72px "Fredoka"', "0123456789.s LAS12UVAS"),
      document.fonts.load('700 20px "Fredoka"', "0123456789.s 12"),
      document.fonts.load('700 72px "Noto Sans SC"', "第位完美通关"),
      document.fonts.load('900 44px "Noto Sans SC"', "跨年吃葡萄全球完成榜"),
      document.fonts.load('700 20px "Noto Sans SC"', "完美通关颗全满跨年好运通关榜十二月已锁定"),
    ];
    await Promise.all(loads);
    await document.fonts.ready;
  });
  await page.waitForTimeout(600);

  const result = await page.evaluate(() => {
    const rgb = {
      surface: "#FFF7E8",
      ink: "#231118",
      primary: "#E52E38",
      grape: "#62C342",
      accent: "#FFB800",
    };
    const FONT = '"Fredoka", "Noto Sans SC", sans-serif';

    const probeBaseline = (id) => {
      const el = document.getElementById(id);
      const rect = el.getBoundingClientRect();
      return rect.top + rect.height;
    };
    const rankRect = document.getElementById("rankRow").getBoundingClientRect();
    const rankPlaceholderRect = document.getElementById("rankPlaceholder").getBoundingClientRect();
    const timePillRect = document.getElementById("timePill").getBoundingClientRect();
    const layout = {
      rankStartX: rankRect.left,
      rankCenterY: rankRect.top + rankRect.height / 2,
      rankBaseline72: probeBaseline("rankProbe"),
      rankMaxWidth: 464,
      timeCenterX: timePillRect.left + timePillRect.width / 2,
      timeBaselineY: probeBaseline("timeProbe"),
      placeholderRight: rankPlaceholderRect.right,
    };

    const sprites = [];
    const makeCanvas = (w, h) => {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      return canvas;
    };
    const roundRectPath = (ctx, x, y, w, h, r) => {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    };

    // 构建一套文字精灵（适合描边 + 硬投影的字形）
    const buildStyleSet = (opts) => {
      const { key, size, chars, fill, strokeWidth = 0, strokeColor = rgb.ink, shadow = 0, letterSpacing = 0, weight = 700 } = opts;
      const measure = makeCanvas(8, 8).getContext("2d");
      const font = `${weight} ${size}px ${FONT}`;
      measure.font = font;
      const fm = measure.measureText("Hg第");
      const ascent = fm.fontBoundingBoxAscent ?? size * 0.88;
      const descent = fm.fontBoundingBoxDescent ?? size * 0.22;
      const padX = Math.ceil(strokeWidth / 2 + 3);
      const padTop = padX;
      const padBottom = padX + Math.ceil(shadow + 2);
      const baseline = padTop + Math.ceil(ascent);
      const height = baseline + Math.ceil(descent) + padBottom;
      const glyphs = {};
      for (const ch of chars) {
        const advance = measure.measureText(ch).width + letterSpacing;
        const w = Math.ceil(advance) + padX * 2;
        const canvas = makeCanvas(w, height);
        const ctx = canvas.getContext("2d");
        ctx.font = font;
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "left";
        ctx.lineJoin = "round";
        ctx.miterLimit = 2;
        const x = padX;
        const y = baseline;
        if (shadow > 0) {
          ctx.fillStyle = strokeColor;
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = strokeWidth;
          if (strokeWidth > 0) ctx.strokeText(ch, x, y + shadow);
          ctx.fillText(ch, x, y + shadow);
        }
        if (strokeWidth > 0) {
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = strokeWidth;
          ctx.strokeText(ch, x, y);
        }
        ctx.fillStyle = fill;
        ctx.fillText(ch, x, y);
        const spriteKey = `${key}:${ch}`;
        sprites.push({ key: spriteKey, canvas });
        glyphs[ch] = { key: spriteKey, advance, w, h: height };
      }
      const space = measure.measureText(" ").width + letterSpacing;
      return { glyphs, space, padX, baseline, height, ascent, descent };
    };

    // 12 颗全满徽章精灵（含旋转与硬投影）
    const buildBadge = () => {
      const measure = makeCanvas(8, 8).getContext("2d");
      const font = `700 20px ${FONT}`;
      measure.font = font;
      const text = "12 颗全满";
      const textW = measure.measureText(text).width;
      const logicalW = Math.ceil(textW) + 32 + 6;
      const logicalH = 44;
      const pad = 18;
      const w = logicalW + pad * 2;
      const h = logicalH + pad * 2 + 8;
      const canvas = makeCanvas(w, h);
      const ctx = canvas.getContext("2d");
      ctx.translate(w / 2, h / 2);
      ctx.rotate((5 * Math.PI) / 180);
      roundRectPath(ctx, -logicalW / 2, -logicalH / 2 + 4, logicalW, logicalH, 20);
      ctx.fillStyle = rgb.ink;
      ctx.fill();
      roundRectPath(ctx, -logicalW / 2, -logicalH / 2, logicalW, logicalH, 20);
      ctx.fillStyle = rgb.grape;
      ctx.fill();
      ctx.strokeStyle = rgb.ink;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = font;
      ctx.fillStyle = rgb.surface;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 1);
      sprites.push({ key: "badge:green", canvas });
      return { key: "badge:green", centerX: w / 2, centerY: h / 2, logicalW, logicalH, w, h };
    };

    const rank72 = buildStyleSet({
      key: "r72",
      size: 72,
      chars: "0123456789第位",
      fill: rgb.primary,
      strokeWidth: 7.2,
      shadow: 5.04,
      letterSpacing: 0.6,
    });
    const rank54 = buildStyleSet({
      key: "r54",
      size: 54,
      chars: "0123456789第位",
      fill: rgb.primary,
      strokeWidth: 5.4,
      shadow: 3.8,
      letterSpacing: 0.45,
    });
    const time = buildStyleSet({
      key: "t20",
      size: 20,
      chars: "0123456789.s完美通关",
      fill: rgb.surface,
      letterSpacing: 0.4,
    });
    const badge = buildBadge();

    // 图集打包（1024 宽）
    const ATLAS_W = 1024;
    const placements = {};
    let cursorX = 1;
    let cursorY = 1;
    let rowH = 0;
    for (const sprite of sprites) {
      const w = sprite.canvas.width;
      const h = sprite.canvas.height;
      if (cursorX + w + 1 > ATLAS_W) {
        cursorX = 1;
        cursorY += rowH + 1;
        rowH = 0;
      }
      placements[sprite.key] = { x: cursorX, y: cursorY, w, h };
      cursorX += w + 1;
      rowH = Math.max(rowH, h);
    }
    const atlasW = ATLAS_W;
    let atlasH = cursorY + rowH + 1;
    if (atlasH > 1024) throw new Error("atlas too tall: " + atlasH);
    const atlas = makeCanvas(atlasW, atlasH);
    const atlasCtx = atlas.getContext("2d");
    for (const sprite of sprites) {
      const p = placements[sprite.key];
      atlasCtx.drawImage(sprite.canvas, p.x, p.y);
    }

    const withRects = (set) => {
      const glyphs = {};
      for (const [ch, glyph] of Object.entries(set.glyphs)) {
        glyphs[ch] = { ...placements[glyph.key], advance: glyph.advance };
      }
      return { ...set, glyphs };
    };
    const badgeRect = placements[badge.key];
    const manifest = {
      atlas: { width: atlasW, height: atlasH },
      layout,
      rankSets: {
        "72": withRects(rank72),
        "54": withRects(rank54),
      },
      time: withRects(time),
      badge: { ...badgeRect, centerX: badge.centerX, centerY: badge.centerY, logicalW: badge.logicalW, logicalH: badge.logicalH },
    };
    return { manifest, atlasDataUrl: atlas.toDataURL("image/png") };
  });

  // 测量完毕：移除探针（1px 内联块）后截取底图
  await page.evaluate(() => {
    document.querySelectorAll(".probe").forEach((el) => el.remove());
  });
  await page.waitForTimeout(150);
  const baseBuffer = await page.screenshot({
    type: "png",
    clip: { x: 0, y: 0, width: 1200, height: 630 },
  });
  await browser.close();

  const atlasBase64 = result.atlasDataUrl.replace(/^data:image\/png;base64,/, "");
  const baseBase64 = Buffer.from(baseBuffer).toString("base64");

  const out = `/* eslint-disable */
// 此文件由 scripts/generate-og-assets.mjs 自动生成，请勿手动编辑。
// base.png（1200×630 静态喜报底图）与 atlas.png（动态名次/用时字形精灵图集）。
export const OG_BASE_PNG_BASE64 =
  "${baseBase64}";

export const OG_ATLAS_PNG_BASE64 =
  "${atlasBase64}";

export const OG_SPRITE_MANIFEST = ${JSON.stringify(result.manifest)};
`;
  const target = path.join(ROOT, "lib", "og-assets.ts");
  fs.writeFileSync(target, out);
  // 同时输出调试图供本地核对
  const debugDir = path.join(ROOT, "assets", "og");
  fs.mkdirSync(debugDir, { recursive: true });
  fs.writeFileSync(path.join(debugDir, "base.png"), baseBuffer);
  fs.writeFileSync(path.join(debugDir, "atlas.png"), Buffer.from(atlasBase64, "base64"));
  fs.writeFileSync(path.join(debugDir, "manifest.json"), JSON.stringify(result.manifest, null, 2));
  console.log("Generated", target, "| base", baseBuffer.length, "B | atlas", Buffer.from(atlasBase64, "base64").length, "B");
  console.log("layout:", JSON.stringify(result.manifest.layout));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
