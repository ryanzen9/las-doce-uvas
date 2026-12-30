import { headers } from "next/headers";

function normalizeHost(host: string): string {
  return host.split(",")[0]?.trim() ?? "";
}

/** 当前请求对应的站点绝对地址（用于 canonical、OG 图、sitemap 等）。 */
export async function getSiteUrl(): Promise<string> {
  try {
    const headerStore = await headers();
    const host = normalizeHost(headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "");
    if (host) {
      const forwardedProto = normalizeHost(headerStore.get("x-forwarded-proto") ?? "");
      const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
      const proto = forwardedProto || (isLocal ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // 静态环境或构建期没有请求头时退回环境变量
  }
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}
