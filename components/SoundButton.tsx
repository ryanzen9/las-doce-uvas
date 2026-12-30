interface SoundButtonProps {
  on: boolean;
  onToggle: () => void;
  tone?: "warm" | "light" | "gold";
  bellFill?: "accent" | "surface";
  labelOn?: string;
  labelOff?: string;
}

/** 右上角钟声开关（布局与造型复刻自 Doop 画板）。 */
export function SoundButton({
  on,
  onToggle,
  tone = "warm",
  bellFill = "accent",
  labelOn = "关闭音效",
  labelOff = "开启音效",
}: SoundButtonProps) {
  return (
    <button
      type="button"
      className="sound-btn"
      data-tone={tone}
      data-on={on ? "true" : "false"}
      aria-label={on ? labelOn : labelOff}
      aria-pressed={on}
      title={on ? `${labelOn}（点击静音）` : labelOff}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
        <path
          d="M12 3C8.5 3 6 5.6 6 9V14L4 17H20L18 14V9C18 5.6 15.5 3 12 3Z"
          fill={bellFill === "surface" ? "var(--color-surface)" : "var(--color-accent)"}
          stroke="var(--color-ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M9.5 17C9.5 18.6 10.6 20 12 20C13.4 20 14.5 18.6 14.5 17" stroke="var(--color-ink)" strokeWidth="2.2" strokeLinecap="round" />
        {!on && (
          <path d="M4 4L20 20" stroke="var(--color-ink)" strokeWidth="2.6" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
