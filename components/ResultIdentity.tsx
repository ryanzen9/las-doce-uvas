import type { PublicCompletion } from "@/lib/types";

export function ResultIdentity({ completion }: { completion: PublicCompletion }) {
  return (
    <div className="share-nickname-pill">
      <bdi>{completion.nickname}</bdi>
      <small>#{completion.shareCode}</small>
    </div>
  );
}
