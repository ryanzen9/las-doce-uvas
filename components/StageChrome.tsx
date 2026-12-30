import { AzulejoTile } from "./AzulejoTile";
import { BrandMark } from "./BrandMark";
import { SoundButton } from "./SoundButton";
import { StatusPill, type StatusTone } from "./StatusPill";

export function StageTiles() {
  return (
    <>
      <AzulejoTile className="stage-tile tl" />
      <AzulejoTile className="stage-tile tr" />
      <AzulejoTile className="stage-tile bl" />
      <AzulejoTile className="stage-tile br" />
    </>
  );
}

interface StageHeaderProps {
  pillTone: StatusTone;
  pillLabel: string;
  soundOn: boolean;
  onToggleSound: () => void;
  soundTone?: "warm" | "light" | "gold";
  bellFill?: "accent" | "surface";
}

export function StageHeader({
  pillTone,
  pillLabel,
  soundOn,
  onToggleSound,
  soundTone = "warm",
  bellFill = "accent",
}: StageHeaderProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <BrandMark className="brand-mark" />
        <span className="brand-name">LAS 12 UVAS</span>
      </div>
      <div className="topbar-pill" aria-live="polite">
        <StatusPill tone={pillTone} label={pillLabel} />
      </div>
      <div className="topbar-side">
        <SoundButton on={soundOn} onToggle={onToggleSound} tone={soundTone} bellFill={bellFill} />
      </div>
    </header>
  );
}
