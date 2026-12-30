"use client";

import { sharePath } from "@/lib/share-links";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { formatDuration, formatRank } from "@/lib/constants";
import { downloadPoster } from "@/lib/poster";
import { updateStoredNickname } from "@/lib/storage";
import type { ClaimCompletionResult, HomeStats, PublicCompletion } from "@/lib/types";
import { sanitizeNickname } from "@/lib/validation";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  completion: ClaimCompletionResult | null;
  stats: HomeStats;
  onNicknameUpdated: (nickname: string) => void;
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function ShareModal({ open, onClose, completion, stats, onNicknameUpdated }: ShareModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [nickname, setNickname] = useState("");
  const [saving, setSaving] = useState(false);
  const [nickError, setNickError] = useState<string | null>(null);
  const [nickSaved, setNickSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [posterBusy, setPosterBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const savedTimer = useRef<number | null>(null);
  const copiedTimer = useRef<number | null>(null);
  const feedbackTimer = useRef<number | null>(null);

  const path = completion && sharePath(completion);

  useEffect(() => {
    if (completion) setNickname(completion.nickname);
  }, [completion?.nickname, completion]);

  useEffect(() => {
    if (!path || typeof window === "undefined") {
      setShareUrl("");
      return;
    }
    setShareUrl(`${window.location.origin}${path}`);
  }, [path, open]);

  useEffect(() => {
    if (!open) return;
    setNickError(null);
    setFeedback(null);
    setCopied(false);
    setNickSaved(false);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  useEffect(
    () => () => {
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
      if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
      if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const showFeedback = useCallback((message: string) => {
    setFeedback(message);
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 3200);
  }, []);

  const copyLink = useCallback(async () => {
    if (!completion) return;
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
      showFeedback("复制失败，请长按或手动选中链接复制");
    }
  }, [completion, showFeedback]);

  const nativeShare = useCallback(async () => {
    if (!completion) return;
    const url = `${window.location.origin}${sharePath(completion)}`;
    const payload = {
      title: `我在跨年吃葡萄全球完成榜拿下了第 ${completion.rank} 位！`,
      text: `${formatDuration(completion.durationMs)} 完美通关，12 颗葡萄一颗没落下！送你一颗，许个新年愿望吧。`,
      url,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
      } catch (error) {
        if ((error as Error)?.name !== "AbortError") {
          await copyLink();
          showFeedback("已为你复制分享链接，去粘贴给好友吧");
        }
      }
    } else {
      await copyLink();
      showFeedback("当前浏览器不支持系统分享，已为你复制专属链接");
    }
  }, [completion, copyLink, showFeedback]);

  const handleRename = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!completion) return;
    const result = sanitizeNickname(nickname);
    if (!result.ok) {
      setNickError(result.error);
      return;
    }
    if (result.value === completion.nickname) {
      setNickSaved(true);
      return;
    }
    setSaving(true);
    setNickError(null);
    try {
      const response = await fetch(`/api/completions/${completion.shareCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: result.value, editToken: completion.editToken }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { completion?: PublicCompletion; error?: string }
        | null;
      if (!response.ok || !payload?.completion) {
        setNickError(payload?.error ?? "昵称保存失败，请稍后再试");
        return;
      }
      setNickname(payload.completion.nickname);
      updateStoredNickname(completion.shareCode, payload.completion.nickname);
      onNicknameUpdated(payload.completion.nickname);
      setNickSaved(true);
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
      savedTimer.current = window.setTimeout(() => setNickSaved(false), 2600);
    } catch {
      setNickError("网络开小差了，请稍后再试");
    } finally {
      setSaving(false);
    }
  };

  const handlePoster = async () => {
    if (!completion || posterBusy) return;
    setPosterBusy(true);
    try {
      const filename = await downloadPoster({
        rank: completion.rank,
        durationMs: completion.durationMs,
        nickname: completion.nickname,
        shareCode: completion.shareCode,
      });
      showFeedback(`高清海报已生成：${filename}`);
    } catch {
      showFeedback("海报生成失败，请稍后再试");
    } finally {
      setPosterBusy(false);
    }
  };

  const totalPlayers = completion ? Math.max(completion.totalPlayers, stats.totalPlayers) : stats.totalPlayers;
  const recent = stats.recent;

  return (
    <div className="modal-root" hidden={!open} data-open={open ? "true" : "false"}>
      <div className="modal-overlay" onClick={onClose} aria-hidden="true" />
      <div
        className="share-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="关闭分享面板">
          <CloseIcon />
        </button>

        <div className="share-modal-head">
          <span className="share-kicker">SHARE YOUR LUCK</span>
          <h2 id="share-modal-title">晒出好运勋章</h2>
        </div>

        {completion ? (
          <>
            <div className="share-summary">
              <div className="share-summary-rank">{formatRank(completion.rank)}</div>
              <div className="share-summary-meta">
                <span className="share-summary-stamp">{formatDuration(completion.durationMs)} 完美通关</span>
                <span className="share-summary-stat">
                  全球已有 <strong>{totalPlayers}</strong> 位玩家完成挑战
                </span>
              </div>
            </div>

            <div className="share-preview">
              <div className="share-preview-skeleton" aria-hidden="true">
                <span className="share-preview-spinner" />
                动态分享卡片生成中…
              </div>
              <img
                src={sharePath(completion, true)}
                width={1200}
                height={630}
                alt={`${completion.nickname} #${completion.shareCode} 的跨年喜报分享卡片预览`}
                loading="lazy"
              />
            </div>

            <form className="nickname-form" onSubmit={handleRename} noValidate>
              <label htmlFor="nickname-input" className="field-label">
                幸运昵称 <span>（支持随时修改）</span>
              </label>
              <div className="nickname-row">
                <input
                  id="nickname-input"
                  name="nickname"
                  type="text"
                  className="text-input"
                  value={nickname}
                  maxLength={16}
                  autoComplete="nickname"
                  enterKeyHint="done"
                  onChange={(event) => {
                    setNickname(event.target.value);
                    if (nickError) setNickError(null);
                  }}
                  aria-invalid={nickError ? true : undefined}
                  aria-describedby="nickname-help"
                />
                <button type="submit" className="chip-btn primary" disabled={saving}>
                  {saving ? "保存中…" : "保存昵称"}
                </button>
              </div>
              {nickError ? (
                <p className="form-error" id="nickname-help" role="alert">
                  {nickError}
                </p>
              ) : (
                <p className={`form-help${nickSaved ? " is-success" : ""}`} id="nickname-help">
                  {nickSaved ? "✓ 昵称已更新，喜报与分享页已同步" : "1-16 个字符；喜报、排行榜与分享页同步更新"}
                </p>
              )}
            </form>

            <div className="share-link-row">
              <label htmlFor="share-url" className="sr-only">
                专属战绩分享链接
              </label>
              <input
                id="share-url"
                type="text"
                className="text-input url-input"
                readOnly
                value={shareUrl}
                onFocus={(event) => event.currentTarget.select()}
              />
              <button type="button" className="chip-btn" onClick={copyLink}>
                {copied ? "已复制 ✓" : "复制链接"}
              </button>
            </div>

            <div className="share-actions">
              <button type="button" className="chip-btn gold" onClick={handlePoster} disabled={posterBusy}>
                {posterBusy ? "生成海报中…" : "保存高清海报"}
              </button>
              <button type="button" className="chip-btn blue" onClick={nativeShare}>
                分享给好友
              </button>
              <a className="chip-btn ghost" href={sharePath(completion)}>
                打开喜报页 →
              </a>
            </div>
            {feedback && (
              <p className="form-feedback" role="status">
                {feedback}
              </p>
            )}
          </>
        ) : (
          <p className="share-empty">
            吃满 12 颗幸运青提并上榜后，这里会生成你的专属好运勋章、动态分享卡片与高清海报。
          </p>
        )}

        <div className="share-board">
          <div className="share-board-head">
            <h3>2027 跨年吃葡萄全球完成榜</h3>
            <span>{totalPlayers > 0 ? `已有 ${totalPlayers} 位完成者` : "等你来抢占第 1 位"}</span>
          </div>
          {recent.length > 0 ? (
            <ol className="board-list">
              {recent.map((item) => {
                const isMe = completion?.shareCode === item.shareCode;
                return (
                  <li key={item.shareCode} className={isMe ? "is-me" : undefined}>
                    <span className="board-rank">#{item.rank}</span>
                    <span className="board-name">
                      {item.nickname}
                      {isMe && <em>我</em>}
                    </span>
                    <span className="board-time">{formatDuration(item.durationMs)}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="board-empty">还没有人上榜，完成挑战即可拿下「全球第 1 位」！</p>
          )}
        </div>
      </div>
    </div>
  );
}
