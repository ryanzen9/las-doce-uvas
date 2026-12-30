/**
 * 客户端高清喜报海报生成（1080×1350 PNG）：完全在本地 Canvas 合成，
 * 复用 Doop 设计稿的配色、花砖、彩旗、皇冠葡萄国王与 12 金星元素。
 */
import { C, azulejoSvg, buntingStageSvg, confettiSprinkleSvg, grapeKingSvg, mascotEatenSvg, svgToDataUri } from "./art-svg";
import { formatDuration, formatRank } from "./constants";

export interface PosterData {
  rank: number;
  durationMs: number;
  nickname: string;
  shareCode: string;
}

const W = 1080;
const H = 1350;

const DISPLAY_STACK = '"Fredoka", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const BODY_STACK = '"Plus Jakarta Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

function displayFont(size: number, weight = 700): string {
  return `${weight} ${size}px ${DISPLAY_STACK}`;
}

function bodyFont(size: number, weight = 600): string {
  return `${weight} ${size}px ${BODY_STACK}`;
}

function rrPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fillRR(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string): void {
  rrPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRR(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  stroke: string,
  lineWidth: number,
): void {
  rrPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  border: number,
  shadow: number,
): void {
  fillRR(ctx, x, y + shadow, w, h, r, C.ink);
  fillRR(ctx, x, y, w, h, r, fill);
  strokeRR(ctx, x + border / 2, y + border / 2, w - border, h - border, Math.max(0, r - border / 2), C.ink, border);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("poster image load failed"));
    image.src = src;
  });
}

function drawImageCW(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  cx: number,
  cy: number,
  w: number,
  h: number,
  rotation = 0,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (rotation) ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(image, -w / 2, -h / 2, w, h);
  ctx.restore();
}

interface PillOptions {
  text: string;
  cx: number;
  cy: number;
  font: string;
  padX: number;
  height: number;
  fill: string;
  color: string;
  border?: number;
  shadow?: number;
  rotation?: number;
  highlight?: boolean;
  shareCode?: string;
}

function drawPill(ctx: CanvasRenderingContext2D, options: PillOptions): number {
  const { text, cx, cy, font, padX, height, fill, color, border = 6, shadow = 8, rotation = 0, highlight = false } = options;
  ctx.save();
  ctx.translate(cx, cy);
  if (rotation) ctx.rotate((rotation * Math.PI) / 180);
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tag = options.shareCode ? `#${options.shareCode}` : "";
  const tagFont = bodyFont(22);
  ctx.font = tagFont;
  const tagWidth = tag ? ctx.measureText(tag).width + 12 : 0;
  ctx.font = font;
  const textWidth = Math.min(ctx.measureText(text).width, 660 - tagWidth);
  const width = textWidth + tagWidth + padX * 2;
  const radius = height / 2;
  fillRR(ctx, -width / 2, -height / 2 + shadow, width, height, radius, C.ink);
  fillRR(ctx, -width / 2, -height / 2, width, height, radius, fill);
  strokeRR(ctx, -width / 2 + border / 2, -height / 2 + border / 2, width - border, height - border, radius - border / 2, C.ink, border);
  if (highlight) {
    fillRR(ctx, -width / 2 + 34, -height / 2 + 12, Math.max(0, width - 68), 13, 6.5, "rgba(255,255,255,0.30)");
  }
  ctx.fillStyle = color;
  ctx.fillText(text, -tagWidth / 2, 2, textWidth);
  if (tag) {
    ctx.fillStyle = "#907358";
    ctx.font = tagFont;
    ctx.fillText(tag, textWidth / 2 + 6, 3);
  }
  ctx.restore();
  return width;
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, fill: string, rotation = 0): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  const inner = radius * 0.3;
  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI / 4) * i;
    const r = i % 2 === 0 ? radius : inner;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

async function ensureFonts(): Promise<void> {
  try {
    const fonts = document.fonts;
    if (!fonts) return;
    const latinSample = "LAS 12 UVAS 2027 0123456789.s";
    const cjkSample = "跨年吃葡萄全球完成榜第位完美通关葡萄我吃完了，好运分你一半";
    await Promise.all([
      fonts.load(`700 72px "Fredoka"`, latinSample),
      fonts.load(`600 72px "Fredoka"`, latinSample),
      fonts.load(`700 30px "Plus Jakarta Sans"`, latinSample),
      fonts.load(`600 30px "Plus Jakarta Sans"`, latinSample),
      // 触发中文系统字体度量（若存在网络字体则一并加载）
      fonts.load(`700 28px "PingFang SC"`, cjkSample).catch(() => []),
    ]);
    await fonts.ready;
  } catch {
    // 字体加载失败时退回系统字体继续生成
  }
}

async function drawPoster(ctx: CanvasRenderingContext2D, data: PosterData): Promise<void> {
  const [sprinkle, bunting, tile, king, mascot] = await Promise.all([
    loadImage(svgToDataUri(confettiSprinkleSvg(W, H))),
    loadImage(svgToDataUri(buntingStageSvg())),
    loadImage(svgToDataUri(azulejoSvg())),
    loadImage(svgToDataUri(grapeKingSvg())),
    loadImage(svgToDataUri(mascotEatenSvg())),
  ]);

  const durationText = `${formatDuration(data.durationMs)} 完美通关`;
  const rankText = formatRank(data.rank);
  const nickname = data.nickname || "幸运葡萄玩家";

  // 1. 石榴红底 + 彩带装饰
  ctx.fillStyle = C.ground;
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(sprinkle, 0, 0, W, H);

  // 2. 顶部跨屏彩旗
  ctx.drawImage(bunting, 0, 4, W, (W * 68) / 1280);

  // 3. 主舞台奶油卡片
  drawCard(ctx, 44, 118, 992, 1160, 56, C.surface, 8, 16);

  // 4. 四角塞维利亚花砖
  const tileW = 72;
  const tileH = (tileW * 59) / 56;
  ctx.drawImage(tile, 44 + 20, 118 + 22, tileW, tileH);
  ctx.drawImage(tile, 44 + 992 - 20 - tileW, 118 + 22, tileW, tileH);
  ctx.drawImage(tile, 44 + 20, 118 + 1160 - 22 - tileW, tileW, tileH);
  ctx.drawImage(tile, 44 + 992 - 20 - tileW, 118 + 1160 - 22 - tileW, tileW, tileH);

  // 5. 顶栏徽章 + 副标语
  drawPill(ctx, {
    text: "¡FELIZ AÑO 2027! · 跨年好运通关榜",
    cx: W / 2,
    cy: 174,
    font: displayFont(30, 700),
    padX: 38,
    height: 60,
    fill: C.accent,
    color: C.ink,
    border: 6,
    shadow: 8,
  });
  ctx.save();
  ctx.font = displayFont(26, 700);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = C.secondary;
  ctx.fillText("LAS 12 UVAS · ¡Que se cumplan tus deseos!", W / 2, 244);
  ctx.restore();

  // 6. 喜报双层荣誉卡
  drawCard(ctx, 118, 286, 844, 692, 56, C.surfaceWarm, 7, 14);
  drawCard(ctx, 148, 318, 784, 628, 40, C.surface, 6, 0);

  // 皇冠葡萄国王
  drawImageCW(ctx, king, W / 2, 474, 322, 202);
  // ¡CAMPEÓN! 徽章
  drawPill(ctx, {
    text: "¡CAMPEÓN!",
    cx: W / 2,
    cy: 358,
    font: displayFont(28, 700),
    padX: 26,
    height: 46,
    fill: C.accent,
    color: C.ink,
    border: 5,
    shadow: 6,
    rotation: -4,
  });

  // 12 枚好运金星
  for (let i = 0; i < 12; i += 1) {
    const cx = W / 2 + (i - 5.5) * 51;
    const cy = 614;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = C.accent;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    drawSparkle(ctx, cx, cy, 8.5, C.surface);
  }

  // 榜单名 + 名次
  ctx.save();
  ctx.font = displayFont(25, 700);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = C.inkMuted;
  ctx.fillText("2027 跨年吃葡萄全球完成榜", W / 2, 668);
  ctx.restore();

  let rankSize = 110;
  ctx.font = displayFont(rankSize, 700);
  while (ctx.measureText(rankText).width + rankSize * 0.2 > 690 && rankSize > 56) {
    rankSize -= 4;
    ctx.font = displayFont(rankSize, 700);
  }
  const rankLine = Math.max(8, rankSize * 0.1);
  const rankShadow = Math.max(6, rankSize * 0.085);
  ctx.save();
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = displayFont(rankSize, 700);
  // 硬投影
  ctx.strokeStyle = C.ink;
  ctx.fillStyle = C.ink;
  ctx.lineWidth = rankLine;
  ctx.strokeText(rankText, W / 2, 754 + rankShadow);
  ctx.fillText(rankText, W / 2, 754 + rankShadow);
  // 描边 + 朱砂红填充
  ctx.strokeText(rankText, W / 2, 754);
  ctx.fillStyle = C.primary;
  ctx.fillText(rankText, W / 2, 754);
  ctx.restore();

  // 幸运昵称胶囊
  drawPill(ctx, {
    text: nickname,
    shareCode: data.shareCode,
    cx: W / 2,
    cy: 848,
    font: displayFont(30, 700),
    padX: 34,
    height: 54,
    fill: C.accentLight,
    color: C.ink,
    border: 5,
    shadow: 6,
  });

  // 塞维利亚蓝祝福胶囊
  drawPill(ctx, {
    text: "葡萄我吃完了，好运分你一半",
    cx: W / 2,
    cy: 912,
    font: displayFont(25, 700),
    padX: 30,
    height: 52,
    fill: C.secondary,
    color: C.surface,
    border: 5,
    shadow: 6,
  });

  // 右上角倾斜红章
  drawPill(ctx, {
    text: durationText,
    cx: 762,
    cy: 294,
    font: displayFont(30, 700),
    padX: 28,
    height: 56,
    fill: C.primary,
    color: C.surface,
    border: 6,
    shadow: 8,
    rotation: 5,
  });

  // 两侧好运金星青提（1 月 & 12 月）
  const drawCornerMascot = (cx: number, cy: number, rotation: number, label: string): void => {
    drawImageCW(ctx, mascot, cx, cy, 98, 106, rotation);
    const bx = cx + 34;
    const by = cy + 36;
    ctx.beginPath();
    ctx.arc(bx, by + 3, 17, 0, Math.PI * 2);
    ctx.fillStyle = C.ink;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx, by, 17, 0, Math.PI * 2);
    ctx.fillStyle = C.grape;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.font = displayFont(19, 700);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = C.surface;
    ctx.fillText(label, bx, by + 1.5);
  };
  drawCornerMascot(106, 882, -8, "1");
  drawCornerMascot(W - 106, 882, 8, "12");

  // 7. 底部 CTA 糖果按钮
  ctx.font = displayFont(42, 700);
  drawPill(ctx, {
    text: "你想许个什么愿？",
    cx: W / 2,
    cy: 1076,
    font: displayFont(42, 700),
    padX: 54,
    height: 98,
    fill: C.accent,
    color: C.ink,
    border: 8,
    shadow: 12,
    highlight: true,
  });

  // 玩法卖点 + 专属喜报链接
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = displayFont(26, 700);
  ctx.fillStyle = C.ink;
  ctx.fillText("愿你新的一年，月月都有好消息", W / 2, 1168);
  ctx.font = bodyFont(22, 600);
  ctx.fillStyle = C.inkMuted;
  ctx.fillText(`我的专属喜报 · /share/${data.shareCode}`, W / 2, 1214);
  ctx.restore();

  // 8. 底部品牌落款
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = displayFont(24, 700);
  ctx.fillStyle = C.surface;
  ctx.globalAlpha = 0.94;
  ctx.fillText("LAS 12 UVAS DE LA SUERTE · 2027", W / 2, 1318);
  ctx.restore();
}

export async function downloadPoster(data: PosterData): Promise<string> {
  if (typeof document === "undefined") throw new Error("Poster can only be generated in the browser");
  await ensureFonts();
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  await drawPoster(ctx, data);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Poster export failed");
  const filename = `las-doce-uvas-第${data.rank}位.png`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  return filename;
}
