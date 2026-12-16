const PHASE_META = {
  loading: { label: 'Reading sky', dot: 'bg-gold-300', pulse: true },
  success: { label: 'Live weather', dot: 'bg-emerald-300', pulse: true },
  error: { label: 'No reading', dot: 'bg-rose-300', pulse: false },
}

function LogoMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="logo-sun" x1="10" y1="8" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffe8ad" />
          <stop offset="1" stopColor="#f0a92e" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <circle cx="16" cy="14.2" r="5.6" fill="url(#logo-sun)" />
      <path d="M7 20.5h18" stroke="rgba(255,255,255,0.55)" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M11 24h10" stroke="rgba(255,255,255,0.25)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

export default function TopBar({ phase = 'loading', locationLine }) {
  const meta = PHASE_META[phase] || PHASE_META.loading

  return (
    <header className="flex items-center justify-between gap-4 py-6 sm:py-8">
      <a
        href="/"
        aria-label="SkyCred home"
        className="flex items-center gap-3 rounded-lg transition-opacity duration-300 hover:opacity-85"
      >
        <LogoMark />
        <span className="text-[17px] font-semibold tracking-[-0.015em] text-white">SkyCred</span>
      </a>

      <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/55 sm:text-[10.5px]">
        {phase === 'success' && locationLine ? (
          <span className="hidden tabular-nums md:inline">{locationLine}</span>
        ) : null}
        <span className="flex items-center gap-2 whitespace-nowrap" aria-live="polite">
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            {meta.pulse ? (
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-60 motion-safe:animate-ping ${meta.dot}`}
              />
            ) : null}
            <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${meta.dot}`} />
          </span>
          {meta.label}
        </span>
      </div>
    </header>
  )
}
