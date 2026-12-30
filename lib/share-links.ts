import type { PublicCompletion } from "./types";

// 改名后让分享页和图片使用新缓存键，URL 不携带昵称明文。
export function sharePath({ shareCode, nickname }: PublicCompletion, image = false): string {
  let version = 2166136261;
  for (const ch of nickname) version = Math.imul(version ^ ch.codePointAt(0)!, 16777619);
  return `/share/${shareCode}${image ? "/og.png" : ""}?v=2-${(version >>> 0).toString(36)}`;
}
