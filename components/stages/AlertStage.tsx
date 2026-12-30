"use client";

import { useEffect, useRef, useState } from "react";
import { AlertRays, BallDropArt } from "../Art";
import { Bunting } from "../Bunting";
import { FestiveButton } from "../FestiveButton";
import { GrapeDial } from "../GrapeDial";
import { StageHeader, StageTiles } from "../StageChrome";
import { playTick, unlockAudio } from "@/lib/sound";

const ALERT_STATES = Array.from({ length: 12 }, () => "alert" as const);

interface AlertStageProps {
  soundOn: boolean;
  onToggleSound: () => void;
  onStrike: () => void;
}

export function AlertStage({ soundOn, onToggleSound, onStrike }: AlertStageProps) {
  const [count, setCount] = useState(3);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  useEffect(() => {
    unlockAudio();
    if (soundRef.current) playTick(0);
    let current = 3;
    const timer = window.setInterval(() => {
      current -= 1;
      if (current >= 1) {
        setCount(current);
        if (soundRef.current) playTick(3 - current);
      } else {
        setCount(0);
        if (soundRef.current) playTick(3);
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="stage-frame" data-stage="alert">
      <main className="stage">
        <AlertRays />
        <StageTiles />
        <StageHeader
          pillTone="gold"
          pillLabel="¡PREPARADOS! · 快端起葡萄碗"
          soundOn={soundOn}
          onToggleSound={onToggleSound}
          soundTone="light"
          bellFill="accent"
        />

        <section className="content">
          <div className="bubble bubble-left" aria-hidden="true">
            端好葡萄！
            <span className="bubble-nub" />
          </div>
          <div className="bubble bubble-right" aria-hidden="true">
            ¡YA VIENE!
            <span className="bubble-nub" />
          </div>

          <GrapeDial variant="alert" states={ALERT_STATES}>
            <BallDropArt className="balldrop-art" />
            <div
              className={`balldrop-number${count === 0 ? " is-go" : ""}`}
              key={count}
              role="status"
              aria-label={count === 0 ? "降球完成，可以开始敲钟" : `降球倒数 ${count}`}
            >
              {count === 0 ? "¡YA!" : count}
            </div>
            <div className="dial-pill gold">降球倒数 · ¡BAJA LA BOLA!</div>
          </GrapeDial>
        </section>

        <footer className="actions">
          <FestiveButton tone="red" label="午夜零点 · 开始敲钟！" onClick={() => onStrike()} />
        </footer>
      </main>
      <Bunting />
    </div>
  );
}
