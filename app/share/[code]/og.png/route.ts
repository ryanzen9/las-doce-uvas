import { createOgImageResponse } from "@/lib/og-response";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ code: string }>;
}

/**
 * 动态战绩 OG 图（1200×630 PNG）。
 * 放在 /share/[code]/og.png 而不是 /api/ 下，避免被 robots.txt 的 /api/ 规则
 * （以及社交平台已缓存的旧版 robots.txt）拦截，同时提供 .png 扩展名兼容更多抓取器。
 */
export async function GET(request: Request, context: RouteContext) {
  const { code } = await context.params;
  return createOgImageResponse(new URL(request.url), code);
}
