import type { CSSProperties, ReactNode } from "react";
import { GrapeMascot, type GrapeState } from "./GrapeMascot";

/** 12 颗青提在 480×480 表盘中的设计稿坐标（按月份 1~12，顺时针排布）。 */
const MASCOT_POSITIONS: Record<number, [number, number]> = {
  1: [298, 33],
  2: [368, 103],
  3: [394, 199],
  4: [368, 295],
  5: [298, 365],
  6: [202, 391],
  7: [106, 365],
  8: [36, 295],
  9: [10, 199],
  10: [36, 103],
  11: [106, 33],
  12: [202, 7],
};

const PROGRESS_RADIUS = 133;
const PROGRESS_CIRCUMFERENCE = 2 * Math.PI * PROGRESS_RADIUS;

interface GrapeDialProps {
  variant: "countdown" | "alert" | "play";
  states: GrapeState[];
  onEat?: (index: number) => void;
  activeIndex?: number;
  /** 0~1：已吃进度圆弧（仅 play 舞台使用）。 */
  progress?: number;
  popIndex?: number | null;
  grapeLabel?: (index: number, state: GrapeState) => string;
  children: ReactNode;
}

export function GrapeDial({
  variant,
  states,
  onEat,
  activeIndex = -1,
  progress = 0,
  popIndex = null,
  grapeLabel,
  children,
}: GrapeDialProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const dashOffset = PROGRESS_CIRCUMFERENCE * (1 - clamped);

  return (
    <div className="dial" data-variant={variant}>
      <div className="dial-inner">
        <svg className="dial-ring" viewBox="0 0 480 480" fill="none" aria-hidden="true">
          {variant === "countdown" && (
            <>
              <circle cx="240" cy="240" r="192" fill="var(--color-surface-warm)" opacity="0.45" />
              <circle cx="240" cy="240" r="192" stroke="var(--color-ink)" strokeWidth="3" strokeDasharray="10 10" opacity="0.28" />
              <circle cx="240" cy="240" r="144" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="3.5" />
              <circle cx="240" cy="240" r="134" stroke="var(--color-accent)" strokeWidth="4" strokeDasharray="4 10" strokeLinecap="round" />
            </>
          )}
          {variant === "alert" && (
            <>
              <circle cx="240" cy="240" r="192" fill="var(--color-surface)" opacity="0.72" />
              <circle cx="240" cy="240" r="192" stroke="var(--color-primary)" strokeWidth="4" strokeDasharray="10 8" opacity="0.5" />
              <circle cx="240" cy="240" r="144" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="4.5" />
              <circle cx="240" cy="240" r="133" stroke="var(--color-primary)" strokeWidth="5" />
            </>
          )}
          {variant === "play" && (
            <>
              <circle cx="240" cy="240" r="192" fill="var(--color-surface-warm)" opacity="0.5" />
              <circle cx="240" cy="240" r="192" stroke="var(--color-accent)" strokeWidth="4" strokeDasharray="10 8" />
              <circle cx="240" cy="240" r="144" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="4.5" />
              <circle
                cx="240"
                cy="240"
                r={PROGRESS_RADIUS}
                stroke="var(--color-accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={PROGRESS_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                opacity={clamped > 0 ? 1 : 0}
                transform="rotate(-90 240 240)"
              />
            </>
          )}
        </svg>

        {states.map((state, index) => {
          const month = index + 1;
          const [x, y] = MASCOT_POSITIONS[month];
          const style = { "--x": x, "--y": y } as CSSProperties;
          const className = [
            `dial-grape gm-${month}`,
            index === activeIndex ? "is-current" : "",
            index === popIndex ? "just-eaten" : "",
          ]
            .filter(Boolean)
            .join(" ");
          if (onEat) {
            return (
              <GrapeMascot
                key={month}
                num={month}
                state={state}
                className={className}
                style={style}
                onClick={() => onEat(index)}
                ariaLabel={grapeLabel ? grapeLabel(index, state) : `${month} 月青提`}
                title={grapeLabel ? grapeLabel(index, state) : undefined}
                data-month={month}
              />
            );
          }
          return <GrapeMascot key={month} num={month} state={state} className={className} style={style} />;
        })}

        <div className="dial-center">{children}</div>
      </div>
    </div>
  );
}
