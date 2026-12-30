import { renameCompletion } from "@/lib/db";
import { isValidShareCode, readJsonBody, sanitizeNickname } from "@/lib/validation";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: NO_STORE });
}

interface RouteContext {
  params: Promise<{ code: string }>;
}

/** 凭本局 editToken 修改幸运昵称（免登录轻量鉴权）。 */
export async function PATCH(request: Request, context: RouteContext) {
  const { code } = await context.params;
  if (!isValidShareCode(code)) return json({ error: "没有找到这份喜报" }, 404);

  const body = await readJsonBody(request);
  if (!body) return json({ error: "请求格式不正确" }, 400);

  const editToken = body.editToken;
  if (typeof editToken !== "string" || editToken.length < 16 || editToken.length > 128) {
    return json({ error: "缺少有效的玩家凭证" }, 400);
  }

  const nicknameResult = sanitizeNickname(body.nickname);
  if (!nicknameResult.ok) return json({ error: nicknameResult.error }, 400);

  const outcome = await renameCompletion(code, editToken, nicknameResult.value);
  if (!outcome.ok) return json({ error: outcome.error }, outcome.status);
  return json({ completion: outcome.completion });
}
