import type { ReactNode } from "react";

export type StatusTone = "cream" | "gold" | "red";

function Star() {
  return (
    <svg className="status-pill-star" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 1L12.6 7.4L19 10L12.6 12.6L10 19L7.4 12.6L1 10L7.4 7.4L10 1Z"
        stroke="var(--color-ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface StatusPillProps {
  tone?: StatusTone;
  label: ReactNode;
  className?: string;
}

/** 顶栏节庆胶贴徽章（复刻自 Doop 组件 StatusPill）。 */
export function StatusPill({ tone = "cream", label, className }: StatusPillProps) {
  return (
    <div className={`status-pill${className ? ` ${className}` : ""}`} data-tone={tone}>
      <Star />
      <span className="status-pill-label">{label}</span>
      <Star />
    </div>
  );
}
