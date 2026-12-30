import type { CSSProperties } from "react";

export type GrapeState = "ready" | "alert" | "active" | "eaten";

interface GrapeMascotProps {
  state?: GrapeState;
  num: number | string;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  ariaLabel?: string;
  title?: string;
  "data-month"?: number;
}

/** 拟人化幸运青提表盘刻度（复刻自 Doop 组件 GrapeMascot，支持 ready / alert / active / eaten 四态）。 */
export function GrapeMascot({
  state = "ready",
  num,
  className,
  style,
  onClick,
  ariaLabel,
  title,
  ...rest
}: GrapeMascotProps) {
  const body = (
    <>
      <svg className="grape-art" viewBox="0 0 76 82" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle className="g-ring-alert" cx="38" cy="46" r="33" stroke="var(--color-accent)" strokeWidth="3.5" strokeDasharray="6 5" />
        <g className="g-ring-active">
          <circle cx="38" cy="46" r="34" fill="var(--color-accent-light)" opacity="0.55" />
          <circle cx="38" cy="46" r="33" stroke="var(--color-accent)" strokeWidth="5" />
          <circle
            cx="38"
            cy="46"
            r="33"
            stroke="var(--color-primary)"
            strokeWidth="5"
            strokeDasharray="140 70"
            strokeLinecap="round"
            transform="rotate(-90 38 46)"
          />
        </g>
        <g className="g-star-spark">
          <path
            d="M9 19L11 13L13 19L19 21L13 23L11 29L9 23L3 21L9 19Z"
            fill="var(--color-accent)"
            stroke="var(--color-ink)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M67 16L68.5 11.5L70 16L74.5 17.5L70 19L68.5 23.5L67 19L62.5 17.5L67 16Z"
            fill="var(--color-primary)"
            stroke="var(--color-ink)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
        <g className="g-leaf">
          <path d="M38 22C38 15 41 11 45 9" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M37 21C29 21 24 16 25 10C32 10 38 14 37 21Z"
            fill="var(--color-grape-dark)"
            stroke="var(--color-ink)"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M31 15L35.5 19.5" stroke="var(--color-grape-light)" strokeWidth="1.8" strokeLinecap="round" />
        </g>
        <g className="g-crown">
          <path
            d="M24 23L27 11L34 18L38 8L42 18L49 11L52 23H24Z"
            fill="var(--color-accent-light)"
            stroke="var(--color-ink)"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="18" r="2.2" fill="var(--color-primary)" />
        </g>
        <circle className="g-body" cx="38" cy="46" r="25" stroke="var(--color-ink)" strokeWidth="3.5" />
        <path className="g-highlight" d="M22 40C22.8 33 28 28.5 34.5 28C32 32 27.5 36.5 22 40Z" />
        <circle cx="26.5" cy="50.5" r="4" fill="var(--color-blush)" opacity="0.82" />
        <circle cx="49.5" cy="50.5" r="4" fill="var(--color-blush)" opacity="0.82" />
        <g className="g-face-ready">
          <path d="M27.5 44.5C29 41.8 32 41.8 33.5 44.5" stroke="var(--color-ink)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M42.5 44.5C44 41.8 47 41.8 48.5 44.5" stroke="var(--color-ink)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M33.5 52C35.8 55.2 40.2 55.2 42.5 52" stroke="var(--color-ink)" strokeWidth="2.8" strokeLinecap="round" />
        </g>
        <g className="g-face-alert">
          <circle cx="30" cy="44" r="3.6" fill="var(--color-ink)" />
          <circle cx="46" cy="44" r="3.6" fill="var(--color-ink)" />
          <circle cx="31.2" cy="42.8" r="1.3" fill="var(--color-surface)" />
          <circle cx="47.2" cy="42.8" r="1.3" fill="var(--color-surface)" />
          <ellipse cx="38" cy="53.5" rx="4.2" ry="5" fill="var(--color-ink)" />
          <ellipse cx="38" cy="55.2" rx="2.4" ry="1.8" fill="var(--color-blush)" />
        </g>
        <g className="g-face-active">
          <path
            d="M26 42.5L33 45L26 47"
            stroke="var(--color-ink)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M50 42.5L43 45L50 47"
            stroke="var(--color-ink)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M31 51.5H45C44.5 57.5 31.5 57.5 31 51.5Z" fill="var(--color-ink)" />
          <path d="M34 55C36 53.6 40 53.6 42 55C40.5 57 35.5 57 34 55Z" fill="var(--color-blush)" />
        </g>
        <g className="g-face-eaten">
          <path d="M26.5 44.5C28 41.5 32 41.5 33.5 44.5" stroke="var(--color-ink)" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="46" cy="44" r="3.2" fill="var(--color-ink)" />
          <circle cx="47" cy="43" r="1.2" fill="var(--color-surface)" />
          <path d="M32 51.5C34.5 56 41.5 56 44 51.5" stroke="var(--color-ink)" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      </svg>
      <span className="grape-badge">{num}</span>
    </>
  );

  const classes = `grape-mascot${className ? ` ${className}` : ""}`;
  if (onClick) {
    return (
      <button
        type="button"
        className={`${classes} grape-btn`}
        data-state={state}
        style={style}
        onClick={onClick}
        aria-label={ariaLabel}
        title={title}
        {...rest}
      >
        {body}
      </button>
    );
  }
  return (
    <div className={classes} data-state={state} style={style} aria-hidden="true" {...rest}>
      {body}
    </div>
  );
}
