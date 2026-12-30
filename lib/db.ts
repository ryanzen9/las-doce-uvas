import { env } from "cloudflare:workers";
import { MAX_DURATION_MS, MIN_DURATION_MS } from "./constants";
import { createLuckyNickname } from "./nicknames";
import { randomHex, safeEqual, sha256Hex } from "./security";
import type { ClaimCompletionResult, CompletionRow, HomeStats, PublicCompletion } from "./types";
import { isValidShareCode } from "./validation";

const SHARE_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const SHARE_CODE_LENGTH = 8;

function getDb(): D1Database | null {
  try {
    return env.DB ?? null;
  } catch {
    return null;
  }
}

function toPublic(row: CompletionRow): PublicCompletion {
  return {
    rank: Number(row.id),
    shareCode: row.share_code,
    nickname: row.nickname,
    durationMs: Number(row.duration_ms),
    createdAt: row.created_at,
  };
}

function generateShareCode(): string {
  const bytes = new Uint8Array(SHARE_CODE_LENGTH);
  crypto.getRandomValues(bytes);
  let code = "";
  for (const byte of bytes) code += SHARE_CODE_ALPHABET[byte % SHARE_CODE_ALPHABET.length];
  return code;
}

function isUniqueShareCodeError(error: unknown): boolean {
  return error instanceof Error && /UNIQUE constraint failed: completions\.share_code/i.test(error.message);
}

/** 首页 SSR 数据：全球累计通关人数 + 最近上榜玩家。数据库异常时优雅降级为空数据。 */
export async function getHomeStats(limit = 6): Promise<HomeStats> {
  const db = getDb();
  if (!db) return { totalPlayers: 0, recent: [] };
  try {
    const safeLimit = Math.max(1, Math.min(1000, Math.floor(limit)));
    const [countResult, recentResult] = await db.batch([
      db.prepare("SELECT COUNT(*) AS total FROM completions"),
      db
        .prepare(
          "SELECT id, share_code, nickname, duration_ms, created_at FROM completions ORDER BY id DESC LIMIT ?",
        )
        .bind(safeLimit),
    ]);
    const countRow = (countResult.results?.[0] ?? {}) as { total?: number | string };
    const rows = (recentResult.results ?? []) as unknown as CompletionRow[];
    return {
      totalPlayers: Number(countRow.total ?? 0),
      recent: rows.map(toPublic),
    };
  } catch (error) {
    console.error("getHomeStats failed:", error);
    return { totalPlayers: 0, recent: [] };
  }
}

export async function getTotalPlayers(): Promise<number> {
  const db = getDb();
  if (!db) return 0;
  try {
    const row = await db.prepare("SELECT COUNT(*) AS total FROM completions").first<{ total: number }>();
    return Number(row?.total ?? 0);
  } catch (error) {
    console.error("getTotalPlayers failed:", error);
    return 0;
  }
}

/** 通过分享码查询公开战绩（不含敏感字段）。 */
export async function getCompletionByCode(code: string): Promise<PublicCompletion | null> {
  if (!isValidShareCode(code)) return null;
  const db = getDb();
  if (!db) return null;
  try {
    const row = await db
      .prepare("SELECT id, share_code, nickname, duration_ms, created_at FROM completions WHERE share_code = ?")
      .bind(code)
      .first<CompletionRow>();
    return row ? toPublic(row) : null;
  } catch (error) {
    console.error("getCompletionByCode failed:", error);
    return null;
  }
}

export interface SharePageData {
  completion: PublicCompletion | null;
  totalPlayers: number;
  recent: PublicCompletion[];
}

/**
 * 喜报页 SSR 数据：在单次 D1 batch 往返中同时取回当前战绩、全球完成人数与最新上榜列表，
 * 避免移动端多次跨区域查询导致首屏等待过久。
 */
export async function getSharePageData(code: string): Promise<SharePageData> {
  const empty: SharePageData = { completion: null, totalPlayers: 0, recent: [] };
  if (!isValidShareCode(code)) return empty;
  const db = getDb();
  if (!db) return empty;
  try {
    const [completionResult, countResult, recentResult] = await db.batch([
      db
        .prepare("SELECT id, share_code, nickname, duration_ms, created_at FROM completions WHERE share_code = ?")
        .bind(code),
      db.prepare("SELECT COUNT(*) AS total FROM completions"),
      db
        .prepare("SELECT id, share_code, nickname, duration_ms, created_at FROM completions ORDER BY id DESC LIMIT 5"),
    ]);
    const row = (completionResult.results?.[0] ?? null) as CompletionRow | null;
    const countRow = (countResult.results?.[0] ?? {}) as { total?: number | string };
    const recentRows = (recentResult.results ?? []) as unknown as CompletionRow[];
    return {
      completion: row ? toPublic(row) : null,
      totalPlayers: Number(countRow.total ?? 0),
      recent: recentRows.map(toPublic),
    };
  } catch (error) {
    console.error("getSharePageData failed:", error);
    return empty;
  }
}

export type ClaimOutcome =
  | { ok: true; result: ClaimCompletionResult }
  | { ok: false; status: number; error: string };

/**
 * 免登录抢榜：按到达顺序原子写入 D1，自增 id 即“全球第 N 位”。
 * 返回本局专属 editToken（明文仅返回一次，数据库只保存 SHA-256 摘要）。
 */
export async function claimCompletion(rawDurationMs: unknown): Promise<ClaimOutcome> {
  const durationMs = typeof rawDurationMs === "number" ? Math.round(rawDurationMs) : Number.NaN;
  if (!Number.isFinite(durationMs) || durationMs < MIN_DURATION_MS || durationMs > MAX_DURATION_MS) {
    return { ok: false, status: 400, error: "通关用时数据无效，请重新完成一局挑战" };
  }
  const db = getDb();
  if (!db) return { ok: false, status: 503, error: "全球榜单暂时开小差，请稍后再试" };

  const nickname = createLuckyNickname();
  const editToken = randomHex(24);
  const editTokenHash = await sha256Hex(editToken);
  const createdAt = new Date().toISOString();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const shareCode = generateShareCode();
    try {
      const inserted = await db
        .prepare(
          "INSERT INTO completions (share_code, nickname, edit_token_hash, duration_ms, created_at) VALUES (?, ?, ?, ?, ?)",
        )
        .bind(shareCode, nickname, editTokenHash, durationMs, createdAt)
        .run();
      const rank = Number(inserted.meta.last_row_id);
      if (!Number.isFinite(rank) || rank <= 0) throw new Error("D1 returned an invalid last_row_id");
      const totalPlayers = await getTotalPlayers();
      return {
        ok: true,
        result: {
          rank,
          shareCode,
          nickname,
          durationMs,
          createdAt,
          editToken,
          totalPlayers: Math.max(totalPlayers, rank),
        },
      };
    } catch (error) {
      if (isUniqueShareCodeError(error) && attempt < 4) continue;
      console.error("claimCompletion failed:", error);
      return { ok: false, status: 500, error: "上榜失败，请点击重试" };
    }
  }
  return { ok: false, status: 500, error: "上榜失败，请点击重试" };
}

export type RenameOutcome =
  | { ok: true; completion: PublicCompletion }
  | { ok: false; status: number; error: string };

/** 凭本局 editToken 修改幸运昵称。 */
export async function renameCompletion(
  code: string,
  editToken: string,
  nickname: string,
): Promise<RenameOutcome> {
  if (!isValidShareCode(code)) return { ok: false, status: 404, error: "没有找到这份喜报" };
  const db = getDb();
  if (!db) return { ok: false, status: 503, error: "榜单暂时开小差，请稍后再试" };
  try {
    const row = await db
      .prepare(
        "SELECT id, share_code, nickname, edit_token_hash, duration_ms, created_at FROM completions WHERE share_code = ?",
      )
      .bind(code)
      .first<CompletionRow>();
    if (!row) return { ok: false, status: 404, error: "没有找到这份喜报" };
    const tokenHash = await sha256Hex(editToken);
    if (!row.edit_token_hash || !safeEqual(tokenHash, row.edit_token_hash)) {
      return { ok: false, status: 403, error: "只有本局玩家本人可以修改昵称" };
    }
    await db
      .prepare("UPDATE completions SET nickname = ? WHERE share_code = ?")
      .bind(nickname, code)
      .run();
    return { ok: true, completion: toPublic({ ...row, nickname }) };
  } catch (error) {
    console.error("renameCompletion failed:", error);
    return { ok: false, status: 500, error: "昵称保存失败，请稍后再试" };
  }
}
