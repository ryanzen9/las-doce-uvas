import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 让所有请求（含普通浏览器与搜索引擎爬虫）都同步等待元数据并直接输出到 <head>，
  // 避免动态流的元数据停留在 <body> 末尾，确保 SEO 与 OG 抓取稳定拿到完整的 head 标签。
  htmlLimitedBots: /.*/,
};

export default nextConfig;
