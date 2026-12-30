import { env } from "cloudflare:workers";
import { DEFAULT_SHARE_IMAGE } from "@/lib/constants";
import { getCompletionByCode } from "@/lib/db";
import { renderRankOgPng } from "@/lib/og-compose";

export const dynamic = "force-dynamic";

const PNG_CACHE_CONTROL = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

async function homeOgFallback(requestUrl: URL): Promise<Response> {
  try {
    const assetUrl = new URL(DEFAULT_SHARE_IMAGE, requestUrl);
    const assetResponse = await env.ASSETS.fetch(new Request(assetUrl.toString()));
    if (assetResponse.ok) {
      const headers = new Headers();
      headers.set("content-type", "image/png");
      headers.set("cache-control", "public, max-age=3600, s-maxage=86400");
      return new Response(assetResponse.body, { status: 200, headers });
    }
  } catch (error) {
    console.error("OG fallback asset fetch failed:", error);
  }
  return Response.redirect(new URL(DEFAULT_SHARE_IMAGE, requestUrl).toString(), 302);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = (url.searchParams.get("code") ?? "").trim();
  const completion = code ? await getCompletionByCode(code) : null;
  if (!completion) return homeOgFallback(url);

  try {
    const png = await renderRankOgPng(completion.rank, completion.durationMs);
    return new Response(png as unknown as BodyInit, {
      status: 200,
      headers: {
        "content-type": "image/png",
        "content-length": String(png.byteLength),
        "cache-control": PNG_CACHE_CONTROL,
      },
    });
  } catch (error) {
    console.error("Dynamic OG render failed:", error);
    return homeOgFallback(url);
  }
}
