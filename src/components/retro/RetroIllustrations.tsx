export function PixelPlanetIcon({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="9" fill="#3EC9B8" stroke="#12112B" strokeWidth="2" />
      <rect x="13" y="13" width="4" height="3" fill="#25857F" />
      <rect x="19" y="19" width="5" height="3" fill="#25857F" />
      <ellipse
        cx="18"
        cy="18"
        rx="16"
        ry="5.5"
        transform="rotate(-22 18 18)"
        stroke="#F47A20"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function RetroComputerIllustration({
  reposCount,
  latestRepo,
}: {
  reposCount: number;
  latestRepo?: string;
}) {
  return (
    <div className="relative w-full max-w-[430px] mx-auto select-none">
      {/* Purple retro starburst backdrop like reference */}
      <svg
        viewBox="0 0 400 320"
        className="w-full h-auto drop-shadow-[8px_8px_0_#090817]"
        role="img"
        aria-label="Retro 90s desktop computer displaying GitHub portfolio workspace"
      >
        {/* Starburst */}
        <polygon
          points="260,12 282,58 334,42 322,94 374,112 332,148 362,194 310,196 308,246 264,218 228,252 216,204 170,210 184,162 142,134 188,108 176,58 226,72"
          fill="#4B2F8A"
          opacity="0.72"
        />
        {/* Sparkles */}
        <rect x="34" y="84" width="6" height="6" fill="#F5B942" />
        <rect x="31" y="87" width="12" height="2" fill="#F5B942" />
        <rect x="36" y="81" width="2" height="12" fill="#F5B942" />

        <rect x="358" y="42" width="6" height="6" fill="#3EC9B8" />

        {/* Monitor outer casing */}
        <rect
          x="84"
          y="36"
          width="232"
          height="174"
          rx="6"
          fill="#DFD4BE"
          stroke="#12112B"
          strokeWidth="4"
        />
        <rect
          x="96"
          y="48"
          width="208"
          height="136"
          rx="4"
          fill="#BDB199"
          stroke="#12112B"
          strokeWidth="3"
        />
        {/* CRT Screen */}
        <rect
          x="106"
          y="58"
          width="188"
          height="116"
          rx="2"
          fill="#1A6E6B"
          stroke="#12112B"
          strokeWidth="3"
        />
        {/* Screen subtle grid & header */}
        <rect x="106" y="58" width="188" height="18" fill="#4D3F72" />
        <text
          x="114"
          y="71"
          fill="#F4EAD5"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="bold"
        >
          GITHUB://IMRANPATHAN0603
        </text>

        {/* Pixel Folder Icon inside CRT */}
        <rect
          x="174"
          y="90"
          width="22"
          height="7"
          fill="#F5B942"
          stroke="#12112B"
          strokeWidth="2.5"
        />
        <rect
          x="174"
          y="96"
          width="52"
          height="36"
          fill="#F5B942"
          stroke="#12112B"
          strokeWidth="2.5"
        />
        <rect x="178" y="102" width="44" height="5" fill="#FCE39D" />

        {/* File label */}
        <text
          x="200"
          y="148"
          textAnchor="middle"
          fill="#FDF7EA"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="bold"
        >
          portfolio.tsx ({reposCount} repos)
        </text>
        {latestRepo ? (
          <text
            x="200"
            y="163"
            textAnchor="middle"
            fill="#3EC9B8"
            fontSize="9"
            fontFamily="monospace"
          >
            latest: {latestRepo.slice(0, 22)}
          </text>
        ) : null}

        {/* Pixel Cursor Arrow */}
        <polygon
          points="232,126 232,148 238,143 243,152 248,149 243,140 250,140"
          fill="#FFFFFF"
          stroke="#12112B"
          strokeWidth="2"
        />

        {/* Monitor power LED */}
        <rect x="284" y="194" width="10" height="6" fill="#3EC9B8" stroke="#12112B" strokeWidth="1.5" />

        {/* Monitor stand */}
        <rect x="164" y="210" width="72" height="14" fill="#B5A88F" stroke="#12112B" strokeWidth="3" />

        {/* Desktop CPU Tower (Horizontal 90s style) */}
        <rect
          x="74"
          y="224"
          width="252"
          height="42"
          rx="3"
          fill="#DFD4BE"
          stroke="#12112B"
          strokeWidth="4"
        />
        {/* Floppy drive slot */}
        <rect x="218" y="238" width="64" height="8" fill="#4D3F72" stroke="#12112B" strokeWidth="2" />
        <rect x="294" y="237" width="14" height="10" fill="#F47A20" stroke="#12112B" strokeWidth="2" />
        {/* Air vents */}
        <line x1="90" y1="236" x2="140" y2="236" stroke="#8C806A" strokeWidth="3" />
        <line x1="90" y1="244" x2="140" y2="244" stroke="#8C806A" strokeWidth="3" />
        <line x1="90" y1="252" x2="140" y2="252" stroke="#8C806A" strokeWidth="3" />

        {/* Keyboard */}
        <polygon
          points="56,276 286,276 298,308 42,308"
          fill="#EFE5D0"
          stroke="#12112B"
          strokeWidth="3.5"
        />
        <rect x="64" y="282" width="180" height="8" fill="#B8AC96" />
        <rect x="60" y="294" width="160" height="8" fill="#B8AC96" />
        <rect x="252" y="282" width="28" height="20" fill="#F47A20" opacity="0.85" />
      </svg>

      {/* Bottom right badge matching "BEST VIEWED IN 800x600" */}
      <div className="mt-2 ml-auto w-fit border-2 border-[#3ec9b8] bg-[#13122b] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#f4ead5] shadow-[3px_3px_0_#090817]">
        <div className="text-[#3ec9b8] font-bold">GITHUB CMS LIVE</div>
        <div>RESPONSIVE • ZERO-DB</div>
      </div>
    </div>
  );
}

export function PixelSmileyIcon({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#F5B942" stroke="#12112B" strokeWidth="2.5" />
      <rect x="10" y="10" width="3" height="5" fill="#12112B" />
      <rect x="19" y="10" width="3" height="5" fill="#12112B" />
      <path
        d="M9 19 C11 24, 21 24, 23 19"
        stroke="#12112B"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function PixelMascotCard() {
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0" aria-hidden="true">
        {/* Cute retro pixel Shiba/terminal buddy */}
        <polygon points="14,18 20,6 28,18" fill="#F47A20" stroke="#12112B" strokeWidth="2.5" />
        <polygon points="36,18 44,6 50,18" fill="#F47A20" stroke="#12112B" strokeWidth="2.5" />
        <rect x="14" y="16" width="36" height="30" rx="6" fill="#F47A20" stroke="#12112B" strokeWidth="2.5" />
        <rect x="20" y="28" width="24" height="16" rx="4" fill="#FDF7EA" />
        <rect x="22" y="23" width="4" height="4" fill="#12112B" />
        <rect x="38" y="23" width="4" height="4" fill="#12112B" />
        <rect x="30" y="30" width="4" height="3" fill="#12112B" />
        <rect x="22" y="46" width="20" height="12" fill="#F47A20" stroke="#12112B" strokeWidth="2.5" />
      </svg>
      <div className="font-mono text-xs">
        <div className="inline-block bg-[#fdf7ea] text-[#12112b] border-2 border-[#12112b] px-2.5 py-1 font-bold shadow-[2px_2px_0_#090817] mb-1.5">
          SHIPPING CLEAN CODE!
        </div>
        <p className="text-[#f4ead5]/85">THANKS FOR VISITING!</p>
      </div>
    </div>
  );
}
