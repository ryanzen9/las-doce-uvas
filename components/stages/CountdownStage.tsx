"use client";

import { useEffect, useState } from "react";
import { BellStickerArt, CountdownBellArt, CountdownDecor, GrapesGlassArt } from "../Art";
import { Bunting } from "../Bunting";
import { FestiveButton } from "../FestiveButton";
import { GrapeDial } from "../GrapeDial";
import { StageHeader, StageTiles } from "../StageChrome";
import { TARGET_TIME_MS, formatCountdown } from "@/lib/constants";
import { unlockAudio } from "@/lib/sound";

const READY_STATES = Array.from({ length: 12 }, () => "ready" as const);

interface CountdownStageProps {
  soundOn: boolean;
  onToggleSound: () => void;
  onStart: () => void;
}

export function CountdownStage({ soundOn, onToggleSound, onStart }: CountdownStageProps) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);

  const msLeft = now === null ? null : Math.max(0, TARGET_TIME_MS - now);
  const clock = msLeft === null ? "--:--" : formatCountdown(msLeft);
  const compact = clock.length > 5;
  const reached = msLeft !== null && msLeft <= 0;

  return (
    <div className="stage-frame" data-stage="countdown">
      <CountdownDecor />
      <main className="stage">
        <StageTiles />
        <StageHeader
          pillTone="cream"
          pillLabel="12·31 太阳门守岁 · PUERTA DEL SOL"
          soundOn={soundOn}
          onToggleSound={onToggleSound}
          soundTone="warm"
          bellFill="accent"
        />

        <section className="content">
          <GrapeDial variant="countdown" states={READY_STATES}>
            <CountdownBellArt className="countdown-bell" />
            <div className={`dial-time${compact ? " compact" : ""}`} suppressHydrationWarning aria-hidden="true">
              {clock}
            </div>
            <div className="dial-pill blue">零点敲钟 · 每响一颗</div>
          </GrapeDial>

          <p className="sr-only" suppressHydrationWarning>
            {reached
              ? "2027 年马德里太阳门零点已敲响，随时可以开始吃葡萄挑战。"
              : `距离 2027 年马德里太阳门零点还有 ${clock}。`}
          </p>

          <div className="side-card sticker-card left" aria-hidden="true">
            <GrapesGlassArt className="sticker-art" />
            <div className="sticker-title">12 颗青提</div>
            <div className="sticker-sub">12 MESES</div>
          </div>
          <div className="side-card sticker-card right" aria-hidden="true">
            <BellStickerArt className="sticker-art" />
            <div className="sticker-title">3s × 12 响</div>
            <div className="sticker-sub">CAMPANADAS</div>
          </div>
        </section>

        <footer className="actions">
          <FestiveButton
            tone="gold"
            label="试敲演练 · ¡PROBAR!"
            onClick={() => {
              unlockAudio();
              onStart();
            }}
          />
        </footer>
      </main>
      <Bunting />
    </div>
  );
}
