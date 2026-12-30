/* 设计稿内所有装饰性矢量插画均 1:1 复刻自 Doop 画板，避免额外位图请求。 */

export function CountdownDecor() {
  return (
    <svg className="frame-decor" viewBox="0 0 1280 800" fill="none" aria-hidden="true">
      <path d="M18 220L22 208L26 220L38 224L26 228L22 240L18 228L6 224L18 220Z" fill="var(--color-accent-light)" />
      <path d="M1254 560L1258 548L1262 560L1274 564L1262 568L1258 580L1254 568L1242 564L1254 560Z" fill="var(--color-accent-light)" />
      <circle cx="18" cy="540" r="6" fill="var(--color-accent)" />
      <circle cx="1262" cy="240" r="6" fill="var(--color-accent)" />
    </svg>
  );
}

export function AlertRays() {
  return (
    <svg className="stage-bg rays" viewBox="0 0 1216 736" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="translate(608,390)">
        <polygon points="0,0 -90,-480 90,-480" fill="var(--color-accent-light)" />
        <polygon points="0,0 240,-440 370,-340" fill="var(--color-accent-light)" />
        <polygon points="0,0 480,-120 480,60" fill="var(--color-accent-light)" />
        <polygon points="0,0 380,320 220,440" fill="var(--color-accent-light)" />
        <polygon points="0,0 90,480 -90,480" fill="var(--color-accent-light)" />
        <polygon points="0,0 -240,440 -370,340" fill="var(--color-accent-light)" />
        <polygon points="0,0 -480,120 -480,-60" fill="var(--color-accent-light)" />
        <polygon points="0,0 -380,-320 -220,-440" fill="var(--color-accent-light)" />
      </g>
    </svg>
  );
}

export function PlayDecor() {
  return (
    <svg className="stage-bg" viewBox="0 0 1216 736" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="608" cy="390" r="290" stroke="var(--color-accent-light)" strokeWidth="6" opacity="0.65" />
      <circle cx="608" cy="390" r="365" stroke="var(--color-primary)" strokeWidth="3" strokeDasharray="14 14" opacity="0.22" />
      <circle cx="145" cy="180" r="8" fill="var(--color-accent)" />
      <circle cx="1075" cy="195" r="7" fill="var(--color-grape)" />
      <circle cx="240" cy="610" r="9" fill="var(--color-primary)" opacity="0.6" />
      <circle cx="980" cy="590" r="8" fill="var(--color-secondary)" opacity="0.6" />
      <path d="M180 260L183 250L186 260L196 263L186 266L183 276L180 266L170 263L180 260Z" fill="var(--color-accent)" />
      <path d="M1040 500L1043 490L1046 500L1056 503L1046 506L1043 516L1040 506L1030 503L1040 500Z" fill="var(--color-accent)" />
    </svg>
  );
}

export function ResultDecor() {
  return (
    <svg className="stage-bg" viewBox="0 0 1216 736" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M98 158 C126 142, 134 196, 166 184" stroke="var(--color-primary)" strokeWidth="7" strokeLinecap="round" />
      <path d="M1118 168 C1084 148, 1080 202, 1044 190" stroke="var(--color-secondary)" strokeWidth="7" strokeLinecap="round" />
      <path d="M132 544 C156 516, 178 566, 206 544" stroke="var(--color-accent)" strokeWidth="7" strokeLinecap="round" />
      <path d="M1082 558 C1058 532, 1036 582, 1006 556" stroke="var(--color-grape)" strokeWidth="7" strokeLinecap="round" />
      <rect x="208" y="138" width="18" height="10" rx="3" transform="rotate(-24 208 138)" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2" />
      <rect x="984" y="144" width="18" height="10" rx="3" transform="rotate(28 984 144)" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="2" />
      <rect x="116" y="346" width="16" height="10" rx="3" transform="rotate(32 116 346)" fill="var(--color-grape)" stroke="var(--color-ink)" strokeWidth="2" />
      <rect x="1084" y="330" width="16" height="10" rx="3" transform="rotate(-28 1084 330)" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2" />
      <rect x="242" y="616" width="18" height="10" rx="3" transform="rotate(18 242 616)" fill="var(--color-secondary)" stroke="var(--color-ink)" strokeWidth="2" />
      <rect x="954" y="612" width="18" height="10" rx="3" transform="rotate(-20 954 612)" fill="var(--color-blush)" stroke="var(--color-ink)" strokeWidth="2" />
      <path d="M174 256L179 240L184 256L200 261L184 266L179 282L174 266L158 261L174 256Z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M1038 258L1043 242L1048 258L1064 263L1048 268L1043 284L1038 268L1022 263L1038 258Z" fill="var(--color-accent-light)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M190 480L194 468L198 480L210 484L198 488L194 500L190 488L178 484L190 480Z" fill="var(--color-blush)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M1018 476L1022 464L1026 476L1038 480L1026 484L1022 496L1018 484L1006 480L1018 476Z" fill="var(--color-grape-light)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="136" cy="212" r="7" fill="var(--color-accent-light)" stroke="var(--color-ink)" strokeWidth="2" />
      <circle cx="1076" cy="222" r="8" fill="var(--color-accent-light)" stroke="var(--color-ink)" strokeWidth="2" />
      <circle cx="104" cy="430" r="6" fill="var(--color-primary)" />
      <circle cx="1110" cy="438" r="6" fill="var(--color-secondary)" />
      <circle cx="290" cy="176" r="5" fill="var(--color-accent)" />
      <circle cx="928" cy="178" r="5" fill="var(--color-grape)" />
    </svg>
  );
}

export function CountdownBellArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 132 76" fill="none" aria-hidden="true">
      <path d="M66 4V16" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M54 12L66 4L78 12" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 42C40 27 52 16 66 16C80 16 92 27 92 42V50H40V42Z" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M22 50H110L116 68H16L22 50Z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M52 46C52 36 58 30 66 30C74 30 80 36 80 46V52H52V46Z" fill="var(--color-accent-light)" stroke="var(--color-ink)" strokeWidth="3" />
      <circle cx="66" cy="54" r="5" fill="var(--color-ink)" />
      <rect x="28" y="57" width="12" height="6" rx="2" fill="var(--color-secondary)" stroke="var(--color-ink)" strokeWidth="2" />
      <rect x="92" y="57" width="12" height="6" rx="2" fill="var(--color-secondary)" stroke="var(--color-ink)" strokeWidth="2" />
    </svg>
  );
}

export function GrapesGlassArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 112 96" fill="none" aria-hidden="true">
      <ellipse cx="56" cy="86" rx="26" ry="5" fill="var(--color-ink)" opacity="0.14" />
      <path d="M24 22H88L79 58C76 68 67 74 56 74C45 74 36 68 33 58L24 22Z" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="3.2" strokeLinejoin="round" />
      <circle cx="42" cy="40" r="9" fill="var(--color-grape)" stroke="var(--color-ink)" strokeWidth="2.6" />
      <circle cx="56" cy="36" r="9" fill="var(--color-grape-light)" stroke="var(--color-ink)" strokeWidth="2.6" />
      <circle cx="70" cy="40" r="9" fill="var(--color-grape)" stroke="var(--color-ink)" strokeWidth="2.6" />
      <circle cx="48" cy="52" r="9" fill="var(--color-grape)" stroke="var(--color-ink)" strokeWidth="2.6" />
      <circle cx="64" cy="52" r="9" fill="var(--color-grape-light)" stroke="var(--color-ink)" strokeWidth="2.6" />
      <circle cx="56" cy="61" r="8" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2.5" />
      <rect x="52" y="74" width="8" height="11" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2.6" />
      <path d="M40 85H72" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M22 22H90" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M84 12L86 6L88 12L94 14L88 16L86 22L84 16L78 14L84 12Z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function BellStickerArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 112 96" fill="none" aria-hidden="true">
      <ellipse cx="56" cy="86" rx="28" ry="5" fill="var(--color-ink)" opacity="0.14" />
      <path d="M30 62C30 40 42 26 56 26C70 26 82 40 82 62L88 70H24L30 62Z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="3.2" strokeLinejoin="round" />
      <circle cx="56" cy="22" r="6" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="2.8" />
      <path d="M48 70C48 75 51.5 79 56 79C60.5 79 64 75 64 70" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="2.8" />
      <path d="M18 36C12 42 12 52 18 58" stroke="var(--color-secondary)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M94 36C100 42 100 52 94 58" stroke="var(--color-secondary)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M26 24L22 18" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
      <path d="M86 24L90 18" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function BallDropArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 74" fill="none" aria-hidden="true">
      <line x1="60" y1="2" x2="60" y2="54" stroke="var(--color-ink)" strokeWidth="5" strokeLinecap="round" />
      <line x1="60" y1="6" x2="60" y2="28" stroke="var(--color-accent)" strokeWidth="3" strokeDasharray="4 5" strokeLinecap="round" />
      <circle cx="60" cy="48" r="21" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="4" />
      <path d="M47 43C48.5 36 54 32 60 32" stroke="var(--color-surface)" strokeWidth="4" strokeLinecap="round" />
      <path d="M36 62H84" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
      <path d="M26 24L32 28M94 24L88 28M22 46L30 46M98 46L90 46" stroke="var(--color-primary)" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function BigBellArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 144 108" fill="none" aria-hidden="true">
      <path d="M22 44C14 52 14 66 22 74" stroke="var(--color-secondary)" strokeWidth="4" strokeLinecap="round" />
      <path d="M12 34C2 46 2 70 12 82" stroke="var(--color-primary)" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
      <path d="M122 44C130 52 130 66 122 74" stroke="var(--color-secondary)" strokeWidth="4" strokeLinecap="round" />
      <path d="M132 34C142 46 142 70 132 82" stroke="var(--color-primary)" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
      <g className="bell-body" transform="rotate(-12 72 52)">
        <circle cx="72" cy="20" r="7" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="3.5" />
        <path d="M40 68C40 42 54 26 72 26C90 26 104 42 104 68L114 78H30L40 68Z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round" />
        <path d="M52 58C52 43 59 34 66 34" stroke="var(--color-surface)" strokeWidth="4.5" strokeLinecap="round" opacity="0.78" />
        <path d="M40 68H104" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="80" cy="84" r="9" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="3.5" />
      </g>
      <path d="M98 86L102 78L106 86L114 90L106 94L102 102L98 94L90 90L98 86Z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function ProgressFaceArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 46 46" fill="none" aria-hidden="true">
      <path d="M15 16L18 7L23 12L28 7L31 16H15Z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="23" cy="27" r="14" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="3" />
      <path d="M16 26C17.5 23.5 20 23.5 21.2 26" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="28" cy="25.5" r="2.2" fill="var(--color-ink)" />
      <path d="M18.5 31C20.5 34 25.5 34 27.5 31" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function GrapeKingArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 210 132" fill="none" aria-hidden="true">
      <path d="M52 104C36 90 34 62 46 42" stroke="var(--color-accent)" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 82L28 76M38 66L24 62M42 50L30 42" stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round" />
      <path d="M158 104C174 90 176 62 164 42" stroke="var(--color-accent)" strokeWidth="5" strokeLinecap="round" />
      <path d="M170 82L182 76M172 66L186 62M168 50L180 42" stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round" />
      <path d="M74 114C66 96 68 78 78 70L132 70C142 78 144 96 136 114Z" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M76 42L82 18L97 31L105 11L113 31L128 18L134 42H76Z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="105" cy="30" r="4" fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="2" />
      <circle cx="88" cy="34" r="2.6" fill="var(--color-secondary)" />
      <circle cx="122" cy="34" r="2.6" fill="var(--color-secondary)" />
      <circle cx="105" cy="78" r="38" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="4.5" />
      <path d="M79 68C81 56 89 48 100 47" stroke="var(--color-accent-light)" strokeWidth="6" strokeLinecap="round" />
      <circle cx="87" cy="84" r="6" fill="var(--color-blush)" opacity="0.85" />
      <circle cx="123" cy="84" r="6" fill="var(--color-blush)" opacity="0.85" />
      <path d="M84 74C87.5 68.5 94 68.5 97.5 74" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
      <path d="M112.5 74C116 68.5 122.5 68.5 126 74" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
      <path d="M94 86H116C115 96 95 96 94 86Z" fill="var(--color-ink)" />
      <path d="M98.5 92C102 89.5 108 89.5 111.5 92C109.2 95.5 100.8 95.5 98.5 92Z" fill="var(--color-blush)" />
      <g transform="translate(136 52) rotate(14)">
        <path d="M8 6H30L27 28C26 35 22 39 19 39C16 39 12 35 11 28L8 6Z" fill="var(--color-accent-light)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M10 18H28L26.5 27C25.6 33 22 36 19 36C16 36 12.4 33 11.5 27L10 18Z" fill="var(--color-accent)" />
        <line x1="19" y1="39" x2="19" y2="54" stroke="var(--color-ink)" strokeWidth="3" />
        <line x1="11" y1="54" x2="27" y2="54" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="16" cy="11" r="2.2" fill="var(--color-surface)" />
        <circle cx="24" cy="4" r="2.4" fill="var(--color-accent)" />
      </g>
      <path d="M68 86L56 80" stroke="var(--color-ink)" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="54" cy="79" r="5" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="3" />
    </svg>
  );
}

export function TwelveGoldStars({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 364 26" fill="none" aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => {
        const cx = 13 + index * 31;
        return (
          <g key={cx}>
            <circle cx={cx} cy="13" r="10" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2.6" />
            <path
              d={`M${cx} 7L${cx + 1.8} 11.2L${cx + 5} 13L${cx + 1.8} 14.8L${cx} 19L${cx - 1.8} 14.8L${cx - 5} 13L${cx - 1.8} 11.2L${cx} 7Z`}
              fill="var(--color-surface)"
            />
          </g>
        );
      })}
    </svg>
  );
}
