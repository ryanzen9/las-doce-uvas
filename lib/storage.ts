import type { ClaimCompletionResult } from "./types";

export interface StoredCompletion {
  shareCode: string;
  editToken: string;
  nickname: string;
  rank: number;
  durationMs: number;
  createdAt: string;
}

const LAST_KEY = "ldu:last-completion";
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
    if (typeof parsed.shareCode !== "string" || typeof parsed.editToken !== "string") return null;
    return {
      shareCode: parsed.shareCode,
      editToken: parsed.editToken,
      nickname: typeof parsed.nickname === "string" ? parsed.nickname : "",
      rank: typeof parsed.rank === "number" ? parsed.rank : 0,
      durationMs: typeof parsed.durationMs === "number" ? parsed.durationMs : 0,
      createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : "",
    };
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
