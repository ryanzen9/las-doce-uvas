import { MAX_NICKNAME_LENGTH } from "./constants";

export type NicknameResult = { ok: true; value: string } | { ok: false; error: string };

const INVISIBLE_CHARS = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060\ufeff<>]/g;

export function sanitizeNickname(raw: unknown): NicknameResult {
  if (typeof raw !== "string") return { ok: false, error: "昵称格式不正确" };
  const cleaned = raw.normalize("NFKC").replace(INVISIBLE_CHARS, "").replace(/\s+/g, " ").trim();
  const length = Array.from(cleaned).length;
  if (length === 0) return { ok: false, error: "昵称不能为空哦" };
  if (length > MAX_NICKNAME_LENGTH) {
    return { ok: false, error: `昵称最多 ${MAX_NICKNAME_LENGTH} 个字符` };
  }
  return { ok: true, value: cleaned };
}

export function isValidShareCode(code: unknown): code is string {
  return typeof code === "string" && /^[2-9A-HJKMNP-Z]{8}$/.test(code);
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}
