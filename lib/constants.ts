/** 跨年目标时刻：西班牙马德里太阳门广场 2027 零点（CET, UTC+1）。 */
export const TARGET_TIME_MS = Date.parse("2027-01-01T00:00:00+01:00");

export const TOTAL_GRAPES = 12;
export const BELL_INTERVAL_MS = 3000;
export const TOTAL_PLAY_MS = TOTAL_GRAPES * BELL_INTERVAL_MS;

/** 合法通关耗时范围（服务端与客户端共用）。最后一响在第 33 秒敲响。 */
export const MIN_DURATION_MS = 10_000;
export const MAX_DURATION_MS = 6 * 60 * 60 * 1000;

export const MAX_NICKNAME_LENGTH = 16;

export const MONTHS_ES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
] as const;

const MONTHS_CN = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"] as const;

/** 12 颗幸运青提的昵称（与表盘 1~12 月刻度一一对应）。 */
export const GRAPE_NICKNAMES: readonly string[] = MONTHS_CN.map((month) => `${month}青提`);

export const SITE_NAME = "Las Doce Uvas · 跨年 12 颗幸运葡萄";
export const SITE_TAGLINE = "听钟吃葡萄，抢全球好运榜";
export const SITE_DESCRIPTION =
  "2027 跨年社交游戏：跟着太阳门 12 响钟声，每 3 秒吃下一颗幸运青提，吃满 12 颗登上全球好运榜！免登录即刻抢榜，生成专属喜报与动态分享卡片。";

export const DEFAULT_SHARE_IMAGE = "/og-image.png";
export const DEFAULT_RANK_IMAGE = "/og-rank.png";

export function formatDuration(ms: number): string {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`;
}

export function formatRank(rank: number): string {
  return `第 ${rank} 位`;
}

export function pad2(value: number): string {
  return String(Math.max(0, value)).padStart(2, "0");
}

/** 按设计稿格式输出倒计时：MM:SS；超过 1 小时则输出 HH:MM:SS。 */
export function formatCountdown(msLeft: number): string {
  const totalSeconds = Math.max(0, Math.ceil(msLeft / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0 ? `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}` : `${pad2(minutes)}:${pad2(seconds)}`;
}
