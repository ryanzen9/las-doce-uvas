import { createOgImageResponse } from "@/lib/og-response";

export const dynamic = "force-dynamic";

/** 兼容旧地址：`/api/og?code=...`，新代码请使用 `/share/[code]/og.png`。 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code") ?? "";
  return createOgImageResponse(url, code);
}
