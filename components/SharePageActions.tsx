"use client";

import { sharePath } from "@/lib/share-links";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { formatDuration } from "@/lib/constants";
import { downloadPoster } from "@/lib/poster";
import { getEditToken, updateStoredNickname } from "@/lib/storage";
import type { PublicCompletion } from "@/lib/types";
import { sanitizeNickname } from "@/lib/validation";

interface SharePageActionsProps {
  completion: PublicCompletion;
}

export function SharePageActions({ completion }: SharePageActionsProps) {
  const router = useRouter();
  const [nickname, setNickname] = useState(completion.nickname);
  const [editToken, setEditToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [posterBusy, setPosterBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState(sharePath(completion));
  const copiedTimer = useRef<number | null>(null);
  const feedbackTimer = useRef<number | null>(null);
  const savedTimer = useRef<number | null>(null);

  useEffect(() => {
    setNickname(completion.nickname);
  }, [completion.nickname]);

  useEffect(() => {
    setEditToken(getEditToken(completion.shareCode));
    if (typeof window !== "undefined") {
      setShareUrl(`${window.location.origin}${sharePath(completion)}`);
    }
  }, [completion.shareCode, completion.nickname]);

  useEffect(
    () => () => {
      if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
      if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
    },
    [],
  );

  const showFeedback = useCallback((message: string) => {
    setFeedback(message);
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 3200);
  }, []);

  const copyLink = useCallback(async () => {
    const url = `${window.location.origin}${sharePath(completion)}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const helper = document.createElement("textarea");
        helper.value = url;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }
      setCopied(true);
      if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      showFeedback("复制失败，请手动选中链接复制");
    }
  }, [completion.shareCode, completion.nickname, showFeedback]);

  const nativeShare = useCallback(async () => {
    const url = `${window.location.origin}${sharePath(completion)}`;
    const payload = {
      title: `${nickname} 在跨年吃葡萄全球完成榜拿下了第 ${completion.rank} 位！`,
      text: `${formatDuration(completion.durationMs)} 完美通关，12 颗葡萄一颗没落下！送你一颗，许个新年愿望吧。`,
      url,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
      } catch (shareError) {
        if ((shareError as Error)?.name !== "AbortError") {
          await copyLink();
          showFeedback("已为你复制喜报链接，去粘贴给好友吧");
        }
      }
    } else {
      await copyLink();
      showFeedback("当前浏览器不支持系统分享，已为你复制喜报链接");
    }
  }, [completion.durationMs, completion.rank, completion.shareCode, completion.nickname, copyLink, nickname, showFeedback]);

  const handlePoster = useCallback(async () => {
    if (posterBusy) return;
    setPosterBusy(true);
    try {
      const filename = await downloadPoster({
        rank: completion.rank,
        durationMs: completion.durationMs,
        nickname,
        shareCode: completion.shareCode,
      });
      showFeedback(`高清海报已生成：${filename}`);
    } catch {
      showFeedback("海报生成失败，请稍后再试");
    } finally {
      setPosterBusy(false);
    }
  }, [completion.durationMs, completion.rank, completion.shareCode, nickname, posterBusy, showFeedback]);

  const handleRename = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editToken) return;
    const result = sanitizeNickname(nickname);
    if (!result.ok) {
      setError(result.error);
      setSaved(false);
      return;
    }
    if (result.value === completion.nickname) {
      setError(null);
      setSaved(true);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/completions/${completion.shareCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: result.value, editToken }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { completion?: PublicCompletion; error?: string }
        | null;
      if (!response.ok || !payload?.completion) {
        setError(payload?.error ?? "昵称保存失败，请稍后再试");
        setSaved(false);
        return;
      }
      setNickname(payload.completion.nickname);
      updateStoredNickname(completion.shareCode, payload.completion.nickname);
      setSaved(true);
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
      savedTimer.current = window.setTimeout(() => setSaved(false), 3000);
      try {
        router.refresh();
      } catch {
        window.location.reload();
      }
    } catch {
      setError("网络开小差了，请稍后再试");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="share-page-actions">
      {editToken && (
        <form className="owner-rename" onSubmit={handleRename} noValidate>
          <div className="owner-rename-head">
            <span className="owner-badge">本局玩家</span>
            <label htmlFor="share-rename-input">修改我的幸运昵称</label>
          </div>
          <div className="nickname-row">
            <input
              id="share-rename-input"
              name="nickname"
              type="text"
              className="text-input"
              value={nickname}
              maxLength={16}
              autoComplete="nickname"
              enterKeyHint="done"
              onChange={(event) => {
                setNickname(event.target.value);
                if (error) setError(null);
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby="share-rename-help"
            />
            <button type="submit" className="chip-btn primary" disabled={saving}>
              {saving ? "保存中…" : "保存昵称"}
            </button>
          </div>
          {error ? (
            <p className="form-error" id="share-rename-help" role="alert">
              {error}
            </p>
          ) : (
            <p className={`form-help${saved ? " is-success" : ""}`} id="share-rename-help">
              {saved ? "✓ 昵称已更新，喜报与分享页已同步" : "1-16 个字符；只有本局玩家本人可以修改"}
            </p>
          )}
        </form>
      )}

      <div className="share-actions">
        <button type="button" className="chip-btn primary" onClick={copyLink}>
          {copied ? "已复制 ✓" : "复制喜报链接"}
        </button>
        <button type="button" className="chip-btn blue" onClick={nativeShare}>
          分享给好友
        </button>
        <button type="button" className="chip-btn gold" onClick={handlePoster} disabled={posterBusy}>
          {posterBusy ? "生成海报中…" : "保存高清海报"}
        </button>
      </div>
      <p className="share-link-text" aria-label="专属喜报链接">
        {shareUrl}
      </p>
      {feedback && (
        <p className="form-feedback" role="status">
          {feedback}
        </p>
      )}
    </div>
  );
}
