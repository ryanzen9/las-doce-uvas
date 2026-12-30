import { claimCompletion } from "@/lib/db";
import { readJsonBody } from "@/lib/validation";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: NO_STORE });
}

/** 免登录抢榜：通关后写入 D1，按先后授予「全球第 N 位」。 */
export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (!body) return json({ error: "请求格式不正确" }, 400);

  const outcome = await claimCompletion(body.durationMs);
  if (!outcome.ok) return json({ error: outcome.error }, outcome.status);
  return json(outcome.result, 201);
}
