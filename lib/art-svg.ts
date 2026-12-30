/**
 * 纯字符串 SVG 素材（颜色已解析为 HEX），供动态 OG 图（Satori / resvg）与客户端高清海报（Canvas）复用。
 * 所有造型均取自 Doop 设计稿。
 */

export const C = {
  ground: "#C8232C",
  surface: "#FFF7E8",
  surfaceWarm: "#FFEAC2",
  ink: "#231118",
  inkMuted: "#6E4753",
  primary: "#E52E38",
  secondary: "#1F5AA6",
  grape: "#62C342",
  grapeLight: "#B4F28C",
  grapeDark: "#2F7D1E",
  accent: "#FFB800",
  accentLight: "#FFE484",
  blush: "#FF7A8A",
} as const;

/** 56×59 塞维利亚花砖（含底部 3px 硬投影），1:1 取自 Doop 组件 AzulejoTile。 */
export function azulejoSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 59" width="56" height="59" fill="none">
  <rect x="1.5" y="4.5" width="53" height="53" rx="10.5" fill="${C.ink}"/>
  <rect x="1.5" y="1.5" width="53" height="53" rx="10.5" fill="${C.surface}" stroke="${C.ink}" stroke-width="3"/>
  <g transform="translate(4 4)">
    <rect x="2" y="2" width="44" height="44" rx="6" fill="${C.surface}" stroke="${C.secondary}" stroke-width="2"/>
    <path d="M2 2H14C14 8.62742 8.62742 14 2 14V2Z" fill="${C.secondary}"/>
    <path d="M46 2H34C34 8.62742 39.3726 14 46 14V2Z" fill="${C.secondary}"/>
    <path d="M2 46H14C14 39.3726 8.62742 34 2 34V46Z" fill="${C.secondary}"/>
    <path d="M46 46H34C34 39.3726 39.3726 34 46 34V46Z" fill="${C.secondary}"/>
    <rect x="13" y="13" width="22" height="22" rx="3" fill="${C.accent}" stroke="${C.ink}" stroke-width="2"/>
    <rect x="13" y="13" width="22" height="22" rx="3" transform="rotate(45 24 24)" fill="${C.secondary}" stroke="${C.ink}" stroke-width="2"/>
    <circle cx="24" cy="24" r="7" fill="${C.surface}" stroke="${C.ink}" stroke-width="2"/>
    <circle cx="24" cy="24" r="3.5" fill="${C.primary}"/>
    <circle cx="24" cy="7.5" r="2" fill="${C.primary}"/>
    <circle cx="24" cy="40.5" r="2" fill="${C.primary}"/>
    <circle cx="7.5" cy="24" r="2" fill="${C.primary}"/>
    <circle cx="40.5" cy="24" r="2" fill="${C.primary}"/>
  </g>
</svg>`;
}

/** 1200×56 顶部彩旗（OG 画板 06 同款配色）。 */
export function buntingOgSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 56" width="1200" height="56" fill="none">
  <path d="M-8 4 Q 140 32, 290 0" stroke="${C.ink}" stroke-width="3.5" fill="none"/>
  <polygon points="48,15 92,20 68,48" fill="${C.accent}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="124,18 168,18 146,48" fill="${C.primary}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="200,15 244,9 226,42" fill="${C.secondary}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M910 0 Q 1060 32, 1208 4" stroke="${C.ink}" stroke-width="3.5" fill="none"/>
  <polygon points="956,9 1000,15 974,42" fill="${C.secondary}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="1032,18 1076,18 1054,48" fill="${C.grape}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="1108,20 1152,15 1132,48" fill="${C.accent}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
</svg>`;
}

/** 1280×68 顶部跨屏彩旗（四幕主舞台与海报同款）。 */
export function buntingStageSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 68" width="1280" height="68" fill="none">
  <path d="M-10 8 Q 320 48, 640 16 T 1290 10" stroke="${C.ink}" stroke-width="3.5" fill="none"/>
  <polygon points="56,16 104,22 76,56" fill="${C.accent}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="154,26 202,30 176,62" fill="${C.grape}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="256,31 304,31 280,64" fill="${C.secondary}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="360,30 408,26 386,60" fill="${C.surface}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="872,26 920,30 894,60" fill="${C.surface}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="976,31 1024,31 1000,64" fill="${C.secondary}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="1078,30 1126,26 1104,62" fill="${C.grape}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="1176,22 1224,16 1204,56" fill="${C.accent}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
</svg>`;
}

/** 210×132 皇冠葡萄国王举香槟（喜报/喜报页/OG/海报共用）。 */
export function grapeKingSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 132" width="210" height="132" fill="none">
  <path d="M52 104C36 90 34 62 46 42" stroke="${C.accent}" stroke-width="5" stroke-linecap="round"/>
  <path d="M40 82L28 76M38 66L24 62M42 50L30 42" stroke="${C.accent}" stroke-width="4" stroke-linecap="round"/>
  <path d="M158 104C174 90 176 62 164 42" stroke="${C.accent}" stroke-width="5" stroke-linecap="round"/>
  <path d="M170 82L182 76M172 66L186 62M168 50L180 42" stroke="${C.accent}" stroke-width="4" stroke-linecap="round"/>
  <path d="M74 114C66 96 68 78 78 70L132 70C142 78 144 96 136 114Z" fill="${C.primary}" stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M76 42L82 18L97 31L105 11L113 31L128 18L134 42H76Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="105" cy="30" r="4" fill="${C.primary}" stroke="${C.ink}" stroke-width="2"/>
  <circle cx="88" cy="34" r="2.6" fill="${C.secondary}"/>
  <circle cx="122" cy="34" r="2.6" fill="${C.secondary}"/>
  <circle cx="105" cy="78" r="38" fill="${C.accent}" stroke="${C.ink}" stroke-width="4.5"/>
  <path d="M79 68C81 56 89 48 100 47" stroke="${C.accentLight}" stroke-width="6" stroke-linecap="round"/>
  <circle cx="87" cy="84" r="6" fill="${C.blush}" opacity="0.85"/>
  <circle cx="123" cy="84" r="6" fill="${C.blush}" opacity="0.85"/>
  <path d="M84 74C87.5 68.5 94 68.5 97.5 74" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
  <path d="M112.5 74C116 68.5 122.5 68.5 126 74" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
  <path d="M94 86H116C115 96 95 96 94 86Z" fill="${C.ink}"/>
  <path d="M98.5 92C102 89.5 108 89.5 111.5 92C109.2 95.5 100.8 95.5 98.5 92Z" fill="${C.blush}"/>
  <g transform="translate(136 52) rotate(14)">
    <path d="M8 6H30L27 28C26 35 22 39 19 39C16 39 12 35 11 28L8 6Z" fill="${C.accentLight}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M10 18H28L26.5 27C25.6 33 22 36 19 36C16 36 12.4 33 11.5 27L10 18Z" fill="${C.accent}"/>
    <line x1="19" y1="39" x2="19" y2="54" stroke="${C.ink}" stroke-width="3"/>
    <line x1="11" y1="54" x2="27" y2="54" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="16" cy="11" r="2.2" fill="${C.surface}"/>
    <circle cx="24" cy="4" r="2.4" fill="${C.accent}"/>
  </g>
  <path d="M68 86L56 80" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="54" cy="79" r="5" fill="${C.accent}" stroke="${C.ink}" stroke-width="3"/>
</svg>`;
}

/** 76×82 已吃满的好运金星青提（不带数字徽章；徽章由调用方按上下文绘制）。 */
export function mascotEatenSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 82" width="76" height="82" fill="none">
  <path d="M24 23L27 11L34 18L38 8L42 18L49 11L52 23H24Z" fill="${C.accentLight}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="38" cy="18" r="2.2" fill="${C.primary}"/>
  <circle cx="38" cy="46" r="25" fill="${C.accent}" stroke="${C.ink}" stroke-width="3.5"/>
  <path d="M22 40C22.8 33 28 28.5 34.5 28C32 32 27.5 36.5 22 40Z" fill="${C.accentLight}"/>
  <circle cx="26.5" cy="50.5" r="4" fill="${C.blush}" opacity="0.82"/>
  <circle cx="49.5" cy="50.5" r="4" fill="${C.blush}" opacity="0.82"/>
  <path d="M26.5 44.5C28 41.5 32 41.5 33.5 44.5" stroke="${C.ink}" stroke-width="2.8" stroke-linecap="round"/>
  <circle cx="46" cy="44" r="3.2" fill="${C.ink}"/>
  <circle cx="47" cy="43" r="1.2" fill="${C.surface}"/>
  <path d="M32 51.5C34.5 56 41.5 56 44 51.5" stroke="${C.ink}" stroke-width="2.8" stroke-linecap="round"/>
</svg>`;
}

/** 40×40 皇冠葡萄品牌标（OG 战绩页金色版，取自 Doop 画板 06 标题行）。 */
export function logoGoldSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40" fill="none">
  <path d="M12 13L15 5L20 10L25 5L28 13H12Z" fill="${C.accentLight}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="20" cy="24" r="12" fill="${C.accent}" stroke="${C.ink}" stroke-width="2.8"/>
  <path d="M14.5 23C15.5 21 17.5 21 18.5 23" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="24" cy="22.8" r="1.8" fill="${C.ink}"/>
  <path d="M17.2 27.5C19 29.8 21 29.8 22.8 27.5" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;
}

/** 20×20 四角星（用于 StatusPill 内，可自定义填充色）。 */
export function starSvg(fill: string, stroke: string = C.ink, strokeWidth = 2): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20" fill="none">
  <path d="M10 1L12.6 7.4L19 10L12.6 12.6L10 19L7.4 12.6L1 10L7.4 7.4L10 1Z" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
</svg>`;
}

/** OG 战绩图左侧 444×444 表盘底图：光环 + 12 枚金星勋章（取自 Doop 画板 06）。 */
export function ogRankDialSvg(): string {
  const medals: Array<[number, number]> = [
    [100, 324],
    [66, 265],
    [59, 197],
    [80, 132],
    [126, 81],
    [188, 54],
    [256, 54],
    [318, 81],
    [364, 132],
    [385, 197],
    [378, 265],
    [344, 324],
  ];
  const medalsSvg = medals
    .map(([cx, cy]) => {
      const star = `M${cx} ${cy - 5.5}L${cx + 1.8} ${cy - 1.8}L${cx + 5.5} ${cy}L${cx + 1.8} ${cy + 1.8}L${cx} ${cy + 5.5}L${cx - 1.8} ${cy + 1.8}L${cx - 5.5} ${cy}L${cx - 1.8} ${cy - 1.8}Z`;
      return `<circle cx="${cx}" cy="${cy}" r="11" fill="${C.accent}" stroke="${C.ink}" stroke-width="2.5"/><path d="${star}" fill="${C.surface}"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 444 444" width="444" height="444" fill="none">
  <circle cx="222" cy="214" r="184" fill="${C.surfaceWarm}" opacity="0.62"/>
  <circle cx="222" cy="214" r="184" stroke="${C.accent}" stroke-width="4" stroke-dasharray="10 8"/>
  <circle cx="222" cy="214" r="144" fill="${C.surface}" stroke="${C.ink}" stroke-width="4.5"/>
  <circle cx="222" cy="214" r="132" stroke="${C.accentLight}" stroke-width="8"/>
  <circle cx="222" cy="214" r="132" stroke="${C.accent}" stroke-width="3.5"/>
  ${medalsSvg}
</svg>`;
}

/** OG 战绩图背景 1136×558 装饰（光环、四角星、彩带、圆点，取自 Doop 画板 06）。 */
export function ogRankBackdropSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1136 558" width="1136" height="558" fill="none">
  <circle cx="308" cy="271" r="236" stroke="${C.accentLight}" stroke-width="10" opacity="0.65"/>
  <circle cx="308" cy="271" r="286" stroke="${C.primary}" stroke-width="3" stroke-dasharray="14 14" opacity="0.24"/>
  <path d="M56 176L59.5 164L63 176L75 179.5L63 183L59.5 195L56 183L44 179.5L56 176Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="72" cy="126" r="6" fill="${C.primary}"/>
  <rect x="44" y="256" width="15" height="9" rx="3" transform="rotate(-24 44 256)" fill="${C.secondary}" stroke="${C.ink}" stroke-width="1.8"/>
  <path d="M46 334 C60 318, 68 352, 84 340" stroke="${C.primary}" stroke-width="5.5" stroke-linecap="round" opacity="0.72"/>
  <path d="M62 424L65 414L68 424L78 427L68 430L65 440L62 430L52 427L62 424Z" fill="${C.blush}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="1076" cy="126" r="7" fill="${C.accentLight}" stroke="${C.ink}" stroke-width="2"/>
  <rect x="1064" y="176" width="16" height="9" rx="3" transform="rotate(26 1064 176)" fill="${C.primary}" stroke="${C.ink}" stroke-width="1.8"/>
  <path d="M1076 244L1079 233L1082 244L1093 247L1082 250L1079 261L1076 250L1065 247L1076 244Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M1058 320 C1072 302, 1082 342, 1100 328" stroke="${C.grape}" stroke-width="6" stroke-linecap="round" opacity="0.82"/>
  <circle cx="1078" cy="390" r="8" fill="${C.secondary}" opacity="0.72"/>
  <rect x="1062" y="424" width="15" height="9" rx="3" transform="rotate(-18 1062 424)" fill="${C.accent}" stroke="${C.ink}" stroke-width="1.8"/>
</svg>`;
}

/** 海报 1200×630 背景彩带/星星装饰（取自 OG 画板 05，供 1080×1350 海报自由缩放排布）。 */
export function confettiSprinkleSvg(width = 1080, height = 1350): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="${width}" height="${height}" fill="none">
  <path d="M84 210 C112 190, 120 250, 156 236" stroke="${C.accent}" stroke-width="9" stroke-linecap="round"/>
  <path d="M924 200 C892 178, 886 240, 848 224" stroke="${C.secondary}" stroke-width="9" stroke-linecap="round"/>
  <path d="M70 760 C98 728, 122 784, 152 760" stroke="${C.primary}" stroke-width="9" stroke-linecap="round"/>
  <path d="M1010 820 C982 790, 956 848, 924 818" stroke="${C.grape}" stroke-width="9" stroke-linecap="round"/>
  <path d="M950 1130 C978 1108, 990 1160, 1022 1140" stroke="${C.accent}" stroke-width="8" stroke-linecap="round"/>
  <path d="M60 1200 C84 1178, 100 1224, 130 1204" stroke="${C.accentLight}" stroke-width="8" stroke-linecap="round"/>
  <rect x="148" y="142" width="34" height="18" rx="6" transform="rotate(-24 148 142)" fill="${C.primary}" stroke="${C.ink}" stroke-width="3"/>
  <rect x="886" y="132" width="34" height="18" rx="6" transform="rotate(28 886 132)" fill="${C.secondary}" stroke="${C.ink}" stroke-width="3"/>
  <rect x="52" y="470" width="30" height="16" rx="6" transform="rotate(32 52 470)" fill="${C.grape}" stroke="${C.ink}" stroke-width="3"/>
  <rect x="998" y="500" width="30" height="16" rx="6" transform="rotate(-28 998 500)" fill="${C.accent}" stroke="${C.ink}" stroke-width="3"/>
  <rect x="176" y="1296" width="34" height="18" rx="6" transform="rotate(18 176 1296)" fill="${C.secondary}" stroke="${C.ink}" stroke-width="3"/>
  <rect x="884" y="1300" width="34" height="18" rx="6" transform="rotate(-20 884 1300)" fill="${C.blush}" stroke="${C.ink}" stroke-width="3"/>
  ${(
    [
      [162, 620, C.accent],
      [928, 640, C.accentLight],
      [140, 1000, C.blush],
      [946, 990, C.grapeLight],
    ] as Array<[number, number, string]>
  )
    .map(([x, y, fill], index) => {
      const size = index % 2 === 0 ? 16 : 13;
      return `<path d="M${x} ${y - size}L${x + size * 0.28} ${y - size * 0.28}L${x + size} ${y}L${x + size * 0.28} ${y + size * 0.28}L${x} ${y + size}L${x - size * 0.28} ${y + size * 0.28}L${x - size} ${y}L${x - size * 0.28} ${y - size * 0.28}Z" fill="${fill}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`;
    })
    .join("")}
  <circle cx="112" cy="330" r="10" fill="${C.accent}"/>
  <circle cx="976" cy="360" r="9" fill="${C.grape}"/>
  <circle cx="86" cy="1070" r="9" fill="${C.primary}" opacity="0.7"/>
  <circle cx="994" cy="1086" r="9" fill="${C.secondary}" opacity="0.7"/>
  <circle cx="250" cy="82" r="8" fill="${C.accentLight}" stroke="${C.ink}" stroke-width="3"/>
  <circle cx="836" cy="80" r="8" fill="${C.accentLight}" stroke="${C.ink}" stroke-width="3"/>
</svg>`;
}

function svgInner(svg: string): string {
  return svg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .trim();
}

/**
 * 动态战绩 OG 图的静态美术底图（1200×630）：把彩旗、主舞台、背景装饰、四角花砖、
 * 表盘、皇冠葡萄国王与 1/12 月好运青提合并为单张 SVG，Satori 只需栅格化一次，
 * 渲染耗时从 ~1.5s 降到 ~0.2s；动态名次、用时与右侧文案由 HTML 覆盖层绘制。
 */
export function ogRankStaticSvg(): string {
  const backdrop = svgInner(ogRankBackdropSvg());
  const dial = svgInner(ogRankDialSvg());
  const king = svgInner(grapeKingSvg());
  const mascot = svgInner(mascotEatenSvg());
  const tile = svgInner(azulejoSvg());
  const bunting = svgInner(buntingOgSvg());
  const kingScaleX = 226 / 210;
  const kingScaleY = 142 / 132;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" fill="none">
  <rect width="1200" height="630" fill="${C.ground}"/>
  <rect x="28" y="39" width="1144" height="566" rx="44" fill="${C.ink}"/>
  <rect x="28" y="29" width="1144" height="566" rx="44" fill="${C.surface}" stroke="${C.ink}" stroke-width="4"/>
  <g transform="translate(32 33)">${backdrop}</g>
  <g transform="translate(48 49)">${tile}</g>
  <g transform="translate(1096 49)">${tile}</g>
  <g transform="translate(48 519)">${tile}</g>
  <g transform="translate(1096 519)">${tile}</g>
  <g transform="translate(118 90)">
    ${dial}
    <g transform="translate(109 163.6) scale(${kingScaleX} ${kingScaleY})">${king}</g>
    <g transform="translate(40 385) rotate(-7) translate(-38 -41)">${mascot}</g>
    <g transform="translate(404 385) rotate(7) translate(-38 -41)">${mascot}</g>
  </g>
  ${bunting}
</svg>`;
}

/** 本文档内 SVG 素材均为纯 ASCII，可直接 base64（Workers / 浏览器 / Node 均内置 btoa）。 */
export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
