"use client";

import { useCallback, useEffect, useState } from "react";
import { ShareModal } from "./ShareModal";
import { AlertStage } from "./stages/AlertStage";
import { CountdownStage } from "./stages/CountdownStage";
import { PlayStage, type ClaimState } from "./stages/PlayStage";
import { ResultStage } from "./stages/ResultStage";
import { playTick, unlockAudio } from "@/lib/sound";
import { saveCompletion } from "@/lib/storage";
import type { ClaimCompletionResult, HomeStats } from "@/lib/types";

type Stage = "countdown" | "alert" | "play" | "result";

interface GameShellProps {
  initialStats: HomeStats;
}

export function GameShell({ initialStats }: GameShellProps) {
  const [stage, setStage] = useState<Stage>("countdown");
  const [soundOn, setSoundOn] = useState(true);
  const [completion, setCompletion] = useState<ClaimCompletionResult | null>(null);
  const [stats, setStats] = useState<HomeStats>(initialStats);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [claimState, setClaimState] = useState<ClaimState>("idle");
  const [claimError, setClaimError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem("ldu:sound") === "off") setSoundOn(false);
    } catch {
      // localStorage 不可用时保持默认开启
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem("ldu:sound", next ? "on" : "off");
      } catch {
        // ignore
      }
      if (next) {
        unlockAudio();
        playTick(2);
      }
      return next;
    });
  }, []);

  const handleStart = useCallback(() => setStage("alert"), []);

  const handleStrike = useCallback(() => {
    setCompletion(null);
    setDurationMs(null);
    setClaimState("idle");
    setClaimError(null);
    setStage("play");
  }, []);

  const handleComplete = useCallback((ms: number) => setDurationMs(ms), []);

  const handleClaim = useCallback(async () => {
    if (durationMs === null || claimState === "loading") return;
    setClaimState("loading");
    setClaimError(null);
    try {
      const response = await fetch("/api/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durationMs }),
      });
      const payload = (await response.json().catch(() => null)) as
        | (ClaimCompletionResult & { error?: string })
        | { error?: string }
        | null;
      if (!response.ok || !payload || !("shareCode" in payload)) {
        setClaimError((payload as { error?: string } | null)?.error ?? "上榜失败，请点击重试");
        setClaimState("error");
        return;
      }
      const result = payload as ClaimCompletionResult;
      setCompletion(result);
      saveCompletion(result);
      setStats((previous) => ({
        totalPlayers: Math.max(result.totalPlayers, previous.totalPlayers + 1),
        recent: [
          {
            rank: result.rank,
            shareCode: result.shareCode,
            nickname: result.nickname,
            durationMs: result.durationMs,
            createdAt: result.createdAt,
          },
          ...previous.recent.filter((item) => item.shareCode !== result.shareCode),
        ].slice(0, 6),
      }));
      setClaimState("idle");
      setStage("result");
    } catch {
      setClaimError("网络开小差了，请点击重试");
      setClaimState("error");
    }
  }, [claimState, durationMs]);

  const handleReplay = useCallback(() => {
    setShareOpen(false);
    setCompletion(null);
    setDurationMs(null);
    setClaimState("idle");
    setClaimError(null);
    setStage("countdown");
  }, []);

  const handleShareOpen = useCallback(() => setShareOpen(true), []);
  const handleShareClose = useCallback(() => setShareOpen(false), []);

  const handleNicknameUpdated = useCallback(
    (nickname: string) => {
      const code = completion?.shareCode;
      setCompletion((previous) => (previous ? { ...previous, nickname } : previous));
      if (code) {
        setStats((previous) => ({
          ...previous,
          recent: previous.recent.map((item) => (item.shareCode === code ? { ...item, nickname } : item)),
        }));
      }
    },
    [completion?.shareCode],
  );

  return (
    <>
      <div className="viewport">
        {stage === "countdown" && (
          <CountdownStage
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onStart={handleStart}
            onStrike={handleStrike}
          />
        )}
        {stage === "alert" && (
          <AlertStage soundOn={soundOn} onToggleSound={toggleSound} onStrike={handleStrike} />
        )}
        {stage === "play" && (
          <PlayStage
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onComplete={handleComplete}
            onClaim={handleClaim}
            claimState={claimState}
            claimError={claimError}
          />
        )}
        {stage === "result" && completion && (
          <ResultStage
            completion={completion}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onShare={handleShareOpen}
            onReplay={handleReplay}
          />
        )}
      </div>
      <ShareModal
        open={shareOpen}
        onClose={handleShareClose}
        completion={completion}
        stats={stats}
        onNicknameUpdated={handleNicknameUpdated}
      />
    </>
  );
}
