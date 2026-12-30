import type { ButtonHTMLAttributes, ReactNode } from "react";

export type FestiveTone = "gold" | "red" | "green" | "cream";

interface FestiveButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: FestiveTone;
  label: ReactNode;
  children?: ReactNode;
  loading?: boolean;
  locked?: boolean;
}

/** 粗描边立体糖果庆典大按钮（复刻自 Doop 组件 FestiveButton）。 */
export function FestiveButton({
  tone = "gold",
  label,
  className,
  loading = false,
  locked = false,
  disabled,
  type = "button",
  ...rest
}: FestiveButtonProps) {
  return (
    <button
      type={type}
      className={`festive-btn${className ? ` ${className}` : ""}`}
      data-tone={tone}
      data-locked={locked ? "true" : undefined}
      data-loading={loading ? "true" : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      {...rest}
    >
      <span className="festive-btn-label">
        {loading ? (
          <>
            <span className="festive-btn-spinner" aria-hidden="true" />
            {label}
          </>
        ) : (
          label
        )}
      </span>
    </button>
  );
}
