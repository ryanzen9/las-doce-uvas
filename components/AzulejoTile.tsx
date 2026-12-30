import type { CSSProperties } from "react";

interface AzulejoTileProps {
  className?: string;
  style?: CSSProperties;
}

/** 塞维利亚彩绘花砖角饰（复刻自 Doop 组件 AzulejoTile）。 */
export function AzulejoTile({ className, style }: AzulejoTileProps) {
  return (
    <div className={`azulejo-tile${className ? ` ${className}` : ""}`} style={style} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="2" width="44" height="44" rx="6" fill="var(--color-surface)" stroke="var(--color-secondary)" strokeWidth="2" />
        <path d="M2 2H14C14 8.62742 8.62742 14 2 14V2Z" fill="var(--color-secondary)" />
        <path d="M46 2H34C34 8.62742 39.3726 14 46 14V2Z" fill="var(--color-secondary)" />
        <path d="M2 46H14C14 39.3726 8.62742 34 2 34V46Z" fill="var(--color-secondary)" />
        <path d="M46 46H34C34 39.3726 39.3726 34 46 34V46Z" fill="var(--color-secondary)" />
        <rect x="13" y="13" width="22" height="22" rx="3" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2" />
        <rect
          x="13"
          y="13"
          width="22"
          height="22"
          rx="3"
          transform="rotate(45 24 24)"
          fill="var(--color-secondary)"
          stroke="var(--color-ink)"
          strokeWidth="2"
        />
        <circle cx="24" cy="24" r="7" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2" />
        <circle cx="24" cy="24" r="3.5" fill="var(--color-primary)" />
        <circle cx="24" cy="7.5" r="2" fill="var(--color-primary)" />
        <circle cx="24" cy="40.5" r="2" fill="var(--color-primary)" />
        <circle cx="7.5" cy="24" r="2" fill="var(--color-primary)" />
        <circle cx="40.5" cy="24" r="2" fill="var(--color-primary)" />
      </svg>
    </div>
  );
}
