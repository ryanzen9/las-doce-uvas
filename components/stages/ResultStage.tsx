"use client";

import { ResultIdentity } from "@/components/ResultIdentity";
import { GrapeKingArt, ResultDecor, TwelveGoldStars } from "../Art";
import { Bunting } from "../Bunting";
import { FestiveButton } from "../FestiveButton";
import { GrapeMascot } from "../GrapeMascot";
import { StageHeader, StageTiles } from "../StageChrome";
import { formatDuration, formatRank } from "@/lib/constants";
import type { PublicCompletion } from "@/lib/types";

interface ResultStageProps {
  completion: PublicCompletion;
  soundOn: boolean;
  onToggleSound: () => void;
  onShare: () => void;
  onReplay: () => void;
}

export function ResultStage({ completion, soundOn, onToggleSound, onShare, onReplay }: ResultStageProps) {
  return (
    <div className="stage-frame" data-stage="result">
      <main className="stage">
        <ResultDecor />
        <StageTiles />
        <StageHeader
          pillTone="gold"
          pillLabel="¡FELIZ AÑO 2027! · ¡Que se cumplan tus deseos!"
          soundOn={soundOn}
          onToggleSound={onToggleSound}
          soundTone="light"
          bellFill="accent"
        />

        <section className="content">
          <div className="result-card">
            <div className="result-stamp">{formatDuration(completion.durationMs)} 完美通关</div>
            <div className="result-mascot left">
              <GrapeMascot num={1} state="eaten" />
            </div>
            <div className="result-mascot right">
              <GrapeMascot num={12} state="eaten" />
            </div>
            <div className="result-inner">
              <GrapeKingArt className="result-king" />
              <TwelveGoldStars className="result-stars" />
              <div className="result-label">2027 跨年吃葡萄全球完成榜</div>
              <div className="result-rank">{formatRank(completion.rank)}</div>
              <ResultIdentity completion={completion} />
              <div className="result-blessing">葡萄我吃完了，好运分你一半</div>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            恭喜！你已完成十二颗幸运葡萄挑战，全球第 {completion.rank} 位，用时{" "}
            {formatDuration(completion.durationMs)}。
          </p>
        </section>

        <footer className="actions actions-two">
          <FestiveButton tone="gold" label="晒出好运勋章" onClick={onShare} />
          <FestiveButton tone="cream" label="再战一局" onClick={onReplay} />
        </footer>
      </main>
      <Bunting />
    </div>
  );
}
