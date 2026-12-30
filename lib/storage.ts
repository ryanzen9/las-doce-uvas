import type { ClaimCompletionResult } from "./types";

export interface StoredCompletion {
  shareCode: string;
  editToken: string;
  nickname: string;
  rank: number;
  durationMs: number;
  createdAt: string;
}

export const LAST_KEY = "ldu:last-completion";
const TOKEN_PREFIX = "ldu:token:";

function tokenKey(code: string): string {
  return `${TOKEN_PREFIX}${code}`;
}

export function saveCompletion(result: ClaimCompletionResult): void {
  if (typeof window === "undefined") return;
  try {
    const stored: StoredCompletion = {
      shareCode: result.shareCode,
      editToken: result.editToken,
      nickname: result.nickname,
      rank: result.rank,
      durationMs: result.durationMs,
      createdAt: result.createdAt,
    };
    window.localStorage.setItem(LAST_KEY, JSON.stringify(stored));
    window.localStorage.setItem(tokenKey(result.shareCode), result.editToken);
  } catch {
    // 无痕模式或存储已满时忽略（不影响榜单与分享链接）
  }
}

export function loadLastCompletion(): StoredCompletion | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredCompletion>;
    if (
      typeof parsed?.shareCode !== "string" || !/^[A-Z0-9]{8}$/.test(parsed.shareCode) ||
      typeof parsed.editToken !== "string" || !parsed.editToken ||
      typeof parsed.nickname !== "string" || !parsed.nickname.trim() ||
      typeof parsed.rank !== "number" || !Number.isSafeInteger(parsed.rank) || parsed.rank < 1 ||
      typeof parsed.durationMs !== "number" || !Number.isFinite(parsed.durationMs) || parsed.durationMs <= 0 ||
      typeof parsed.createdAt !== "string" || !Number.isFinite(Date.parse(parsed.createdAt))
    ) return null;
    return parsed as StoredCompletion;
  } catch {
    return null;
  }
}

export function updateStoredNickname(code: string, nickname: string): void {
  if (typeof window === "undefined") return;
  try {
    const last = loadLastCompletion();
    if (last && last.shareCode === code) {
      window.localStorage.setItem(LAST_KEY, JSON.stringify({ ...last, nickname }));
    }
  } catch {
    // ignore
  }
}

export function getEditToken(code: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const token = window.localStorage.getItem(tokenKey(code));
    if (token) return token;
    const last = loadLastCompletion();
    return last && last.shareCode === code ? last.editToken : null;
  } catch {
    return null;
  }
}
