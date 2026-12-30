"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BigBellArt, PlayDecor, ProgressFaceArt } from "../Art";
import { Bunting } from "../Bunting";
import { FestiveButton } from "../FestiveButton";
import { GrapeDial } from "../GrapeDial";
import type { GrapeState } from "../GrapeMascot";
import { StageHeader, StageTiles } from "../StageChrome";
import type { StatusTone } from "../StatusPill";
import {
  BELL_INTERVAL_MS,
  GRAPE_NICKNAMES,
  MONTHS_ES,
  TOTAL_GRAPES,
  TOTAL_PLAY_MS,
  formatDuration,
  pad2,
} from "@/lib/constants";
import { playBell, playEat, playNudge, playWin } from "@/lib/sound";

export type ClaimState = "idle" | "loading" | "error";

interface PlayStageProps {
  soundOn: boolean;
  onToggleSound: () => void;
  onComplete: (durationMs: number) => void;
  onClaim: () => void;
  claimState: ClaimState;
  claimError: string | null;
}

export function PlayStage({
  soundOn,
  onToggleSound,
  onComplete,
  onClaim,
  claimState,
  claimError,
}: PlayStageProps) {
  const [startAt] = useState(() => Date.now());
  const [eaten, setEaten] = useState<boolean[]>(() => Array.from({ length: TOTAL_GRAPES }, () => false));
  const [elapsed, setElapsed] = useState(0);
  const [completedMs, setCompletedMs] = useState<number | null>(null);
  const [lastEaten, setLastEaten] = useState<number | null>(null);
  const [ringKey, setRingKey] = useState(0);
  const [eatTick, setEatTick] = useState(0);
  const [hint, setHint] = useState<string | null>(null);

  const stateRef = useRef({
    eaten: Array.from({ length: TOTAL_GRAPES }, () => false),
    completed: false,
  });
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const lastBellRef = useRef(0);
  const tickTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const popTimerRef = useRef<number | null>(null);

  const showHint = useCallback((message: string) => {
    setHint(message);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setHint(null), 2400);
  }, []);

  const eat = useCallback(
    (index: number): boolean => {
      const current = stateRef.current;
      if (current.completed || current.eaten[index]) return false;
      const elapsedNow = Date.now() - startAt;
      if (elapsedNow < index * BELL_INTERVAL_MS) return false;

      const next = current.eaten.slice();
      next[index] = true;
      current.eaten = next;
      setEaten(next);
      setLastEaten(index);
      setEatTick((value) => value + 1);

      const count = next.reduce((sum, value) => (value ? sum + 1 : sum), 0);
      if (count >= TOTAL_GRAPES) {
        current.completed = true;
        if (tickTimerRef.current) window.clearInterval(tickTimerRef.current);
        setCompletedMs(elapsedNow);
        setHint(null);
        if (soundRef.current) playWin();
        onCompleteRef.current(elapsedNow);
      } else if (soundRef.current) {
        playEat(count);
      }
      return true;
    },
    [startAt],
  );

  const eatSmart = useCallback(() => {
    const current = stateRef.current;
    if (current.completed) return;
    const elapsedNow = Date.now() - startAt;
    const ringsNow = Math.min(TOTAL_GRAPES, Math.floor(elapsedNow / BELL_INTERVAL_MS) + 1);
    if (elapsedNow < TOTAL_PLAY_MS) {
      const active = ringsNow - 1;
      if (!current.eaten[active]) {
        eat(active);
        return;
      }
    }
    // 补点：优先吃下最早漏掉的那一颗
    for (let i = 0; i < TOTAL_GRAPES; i += 1) {
      if (i < ringsNow && !current.eaten[i]) {
        eat(i);
        return;
      }
    }
  }, [eat, startAt]);

  // 50ms 心跳：驱动每 3 秒一响的节奏、倒数与漏吃状态
  useEffect(() => {
    const tick = () => {
      const nowElapsed = Math.max(0, Date.now() - startAt);
      setElapsed(nowElapsed);
      const rings = Math.min(TOTAL_GRAPES, Math.floor(nowElapsed / BELL_INTERVAL_MS) + 1);
      if (rings > lastBellRef.current) {
        lastBellRef.current = rings;
        setRingKey((value) => value + 1);
        if (!stateRef.current.completed && soundRef.current) {
          playBell(nowElapsed <= TOTAL_PLAY_MS ? 1 : 0.7);
        }
      }
      if (nowElapsed >= TOTAL_PLAY_MS + 300 && tickTimerRef.current) {
        window.clearInterval(tickTimerRef.current);
        tickTimerRef.current = null;
      }
    };
    tick();
    tickTimerRef.current = window.setInterval(tick, 50);
    return () => {
      if (tickTimerRef.current) {
        window.clearInterval(tickTimerRef.current);
        tickTimerRef.current = null;
      }
    };
  }, [startAt]);

  // 吃下青提后的短暂波普动画
  useEffect(() => {
    if (lastEaten === null) return;
    if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
    popTimerRef.current = window.setTimeout(() => setLastEaten(null), 380);
    return () => {
      if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
    };
  }, [lastEaten]);

  useEffect(
    () => () => {
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
    },
    [],
  );

  // 空格键：吃下当前钟声的青提，或补点最早漏掉的一颗
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" && event.key !== " ") return;
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target) {
        if (target.closest("a, input, textarea, select, [contenteditable='true']")) return;
        if (target.closest(".sound-btn")) return;
        if (target.closest(".festive-btn") && !target.closest(".grape-btn")) return;
      }
      event.preventDefault();
      eatSmart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [eatSmart]);

  const handleGrapeClick = (index: number) => {
    if (stateRef.current.completed) return;
    const elapsedNow = Date.now() - startAt;
    if (elapsedNow < index * BELL_INTERVAL_MS) {
      if (soundRef.current) playNudge();
      showHint(`${GRAPE_NICKNAMES[index]} 的钟声还没敲响，再等等～`);
      return;
    }
    eat(index);
  };

  /**
   * 底部大按钮（移动端主交互）：
   * - 游戏进行中：显示「吃下了 <葡萄昵称>！」，点击标记吃下当前/补点目标；
   * - 吃满 12 颗：变为「我吃完了！」，点击后才上报抢榜并完成游戏。
   */
  const handleActionClick = () => {
    const current = stateRef.current;
    if (current.completed) {
      onClaim();
      return;
    }
    const elapsedNow = Date.now() - startAt;
    const ringsNow = Math.min(TOTAL_GRAPES, Math.floor(elapsedNow / BELL_INTERVAL_MS) + 1);
    // 优先吃当前钟声的葡萄
    if (elapsedNow < TOTAL_PLAY_MS) {
      const active = ringsNow - 1;
      if (!current.eaten[active]) {
        eat(active);
        return;
      }
    }
    // 当前已吃下则补点最早漏掉的一颗
    for (let i = 0; i < TOTAL_GRAPES; i += 1) {
      if (i < ringsNow && !current.eaten[i]) {
        eat(i);
        return;
      }
    }
    // 没有可吃的：刚吃下当前葡萄，等下一响
    if (soundRef.current) playNudge();
    const waiting = Math.max(0, Math.min(TOTAL_GRAPES - 1, ringsNow - 1));
    showHint(`已吃下 ${GRAPE_NICKNAMES[waiting]}，等下一响钟声再吃～`);
  };

  const allRung = elapsed >= TOTAL_PLAY_MS;
  const rings = Math.min(TOTAL_GRAPES, Math.floor(elapsed / BELL_INTERVAL_MS) + 1);
  const activeIndex = completedMs === null && !allRung ? rings - 1 : -1;
  const remainingMs = completedMs === null && !allRung ? BELL_INTERVAL_MS - (elapsed % BELL_INTERVAL_MS) : 0;
  const eatenCount = eaten.reduce((sum, value) => (value ? sum + 1 : sum), 0);
  const progress = completedMs !== null ? 1 : eatenCount / TOTAL_GRAPES;

  const states: GrapeState[] = MONTHS_ES.map((_, index) => {
    if (eaten[index]) return "eaten";
    if (index === activeIndex) return "active";
    if (index < rings) return "alert";
    return "ready";
  });

  let pillTone: StatusTone = "red";
  let pillLabel: string;
  if (completedMs !== null) {
    pillTone = "gold";
    pillLabel = `12 颗全满 · 用时 ${formatDuration(completedMs)}`;
  } else if (allRung) {
    pillTone = "cream";
    pillLabel = `补点时间 · 还差 ${TOTAL_GRAPES - eatenCount} 颗`;
  } else {
    const monthIndex = Math.max(0, Math.min(TOTAL_GRAPES - 1, rings - 1));
    pillLabel = `第 ${pad2(rings)} 响 / 共 12 响 · ${MONTHS_ES[monthIndex]}`;
  }

  const timeText =
    completedMs !== null ? formatDuration(completedMs) : allRung ? "0.0s" : `${(remainingMs / 1000).toFixed(1)}s`;
  // 表盘中心进度条：单响 3 秒倒计时条（与 1.8s 数字同步走空，每响重置；补点阶段为 0%，吃满后定格为 100%）
  const barPercent = completedMs !== null ? 100 : allRung ? 0 : (remainingMs / BELL_INTERVAL_MS) * 100;

  const grapeLabel = (index: number, state: GrapeState) => {
    const name = MONTHS_ES[index];
    const nickname = GRAPE_NICKNAMES[index];
    switch (state) {
      case "eaten":
        return `${nickname}（${name}）已吃下`;
      case "active":
        return `${nickname}（${name}）钟声正响，点击、按空格或点底部大按钮吃下`;
      case "alert":
        return `${nickname}（${name}）漏吃了，点击、按空格或点底部大按钮补吃`;
      default:
        return `${nickname}（${name}），等待钟声`;
    }
  };

  // 底部大按钮状态：active 未吃 → 优先当前钟声；否则补点最早漏吃的一颗；都已吃下则等下一响
  const isCompleted = completedMs !== null;
  const activeUneaten = activeIndex >= 0 && !eaten[activeIndex] ? activeIndex : -1;
  const missedIndex = states.findIndex((state) => state === "alert");
  const targetIndex = isCompleted ? -1 : activeUneaten >= 0 ? activeUneaten : missedIndex;
  const waitingIndex =
    !isCompleted && targetIndex < 0
      ? activeIndex >= 0
        ? activeIndex
        : Math.max(0, Math.min(TOTAL_GRAPES - 1, rings - 1))
      : -1;
  const ctaReady = isCompleted || targetIndex >= 0;

  let ctaLabel: string;
  if (claimState === "loading") {
    ctaLabel = "正在上榜…";
  } else if (claimState === "error") {
    ctaLabel = "上榜失败 · 点此重试";
  } else if (isCompleted) {
    ctaLabel = "我吃完了！";
  } else if (targetIndex >= 0) {
    ctaLabel = `吃下了 ${GRAPE_NICKNAMES[targetIndex]}！`;
  } else {
    ctaLabel = `已吃下 ${GRAPE_NICKNAMES[waitingIndex]} ✓`;
  }

  const ctaState = claimState === "loading" ? "loading" : claimState === "error" ? "error" : isCompleted ? "done" : targetIndex >= 0 ? "eat" : "waiting";
  const ctaKey = ctaState === "done" || ctaState === "loading" || ctaState === "error" ? ctaState : targetIndex >= 0 ? `eat-${targetIndex}` : `wait-${ringKey}-${waitingIndex}`;
  const toast = claimError ?? hint;

  return (
    <div className="stage-frame" data-stage="play">
      <main className="stage">
        <PlayDecor />
        <StageTiles />
        <StageHeader
          pillTone={pillTone}
          pillLabel={pillLabel}
          soundOn={soundOn}
          onToggleSound={onToggleSound}
          soundTone="gold"
          bellFill="surface"
        />

        <section className="content">
          <GrapeDial
            variant="play"
            states={states}
            onEat={handleGrapeClick}
            activeIndex={activeIndex}
            progress={progress}
            popIndex={lastEaten}
            grapeLabel={grapeLabel}
          >
            <div className="dong-badge" key={`dong-${ringKey}`} aria-hidden="true">
              ¡DONG!
            </div>
            <div className="bell-wrap" key={`bell-${ringKey}`} aria-hidden="true">
              <BigBellArt className="big-bell" />
            </div>
            <div className="play-time" aria-hidden="true">
              {timeText}
            </div>
            <div className="time-bar" aria-hidden="true" title="本响剩余时间">
              <div className="time-bar-fill" style={{ width: `${barPercent}%` }} />
            </div>
          </GrapeDial>

          <p className="sr-only" id="play-instructions">
            钟声每 3 秒敲响一次，共 12 响，每颗青提对应一个西班牙月份昵称 ENERO 到 DICIEMBRE。当月青提发光时，点击它、按空格键，或点击底部「吃下了 ENERO」这样的大按钮吃下；漏吃的青提会变成金色虚线圆圈，可以随时补吃。吃满 12 颗后，底部按钮会变成「我吃完了！」，点击即可抢榜。
          </p>
          <p className="sr-only" aria-live="polite">
            {completedMs !== null
              ? `已吃满 12 颗，用时 ${formatDuration(completedMs)}，点击底部“我吃完了”即可抢榜。`
              : allRung
                ? `12 响已敲完，已吃 ${eatenCount} 颗，还差 ${TOTAL_GRAPES - eatenCount} 颗。`
                : `第 ${rings} 响，${MONTHS_ES[Math.max(0, rings - 1)]}，已吃 ${eatenCount} 颗。`}
          </p>

          <div className="side-card hud-card hud-progress" aria-hidden="true">
            <ProgressFaceArt className="hud-face" />
            <div className="hud-text">
              <span className="hud-label">已吃进度</span>
              <span className={`hud-value${completedMs !== null ? " is-done" : ""}`} key={eatenCount}>
                {eatenCount} / 12
              </span>
            </div>
          </div>

          <div className="side-card hud-card hud-nam" key={`nam-${eatTick}`} aria-hidden="true">
            <span className="nam-title">¡ÑAM!</span>
            <span className="nam-sub">一口一颗！</span>
          </div>
        </section>

        <footer className="actions play-actions">
          {toast && (
            <div
              className={`hint-toast${claimError ? " is-error" : ""}`}
              role={claimError ? "alert" : "status"}
              aria-live={claimError ? "assertive" : "polite"}
            >
              {toast}
            </div>
          )}
          <div
            className="play-cta-pop"
            data-ready={ctaReady ? "true" : "false"}
            data-cta-state={ctaState}
            key={`cta-${ctaKey}`}
          >
            <FestiveButton
              tone="green"
              label={ctaLabel}
              loading={claimState === "loading"}
              locked={!ctaReady}
              aria-disabled={!ctaReady || undefined}
              aria-describedby="play-instructions"
              onClick={handleActionClick}
            />
          </div>
        </footer>
      </main>
      <Bunting />
    </div>
  );
}
