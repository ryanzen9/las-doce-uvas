interface BrandMarkProps {
  className?: string;
  variant?: "grape" | "gold";
}

export function BrandMark({ className, variant = "grape" }: BrandMarkProps) {
  if (variant === "gold") {
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
        <path
          d="M12 13L15 5L20 10L25 5L28 13H12Z"
          fill="var(--color-accent-light)"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="24" r="12" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2.8" />
        <path
          d="M14.5 23C15.5 21 17.5 21 18.5 23"
          stroke="var(--color-ink)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="24" cy="22.8" r="1.8" fill="var(--color-ink)" />
        <path
          d="M17.2 27.5C19 29.8 21 29.8 22.8 27.5"
          stroke="var(--color-ink)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 13L15 5L20 10L25 5L28 13H12Z"
        fill="var(--color-accent)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="24" r="12" fill="var(--color-grape)" stroke="var(--color-ink)" strokeWidth="2.8" />
      <circle cx="16" cy="23" r="1.8" fill="var(--color-ink)" />
      <circle cx="24" cy="23" r="1.8" fill="var(--color-ink)" />
      <path
        d="M17.5 27.5C19 29.2 21 29.2 22.5 27.5"
        stroke="var(--color-ink)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
