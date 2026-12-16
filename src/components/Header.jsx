import { CloudGlyph } from './icons.jsx'

export default function Header() {
  return (
    <header className="flex items-center justify-between gap-3 py-6 sm:py-8">
      <a
        href="/"
        className="flex items-center gap-2.5 rounded-2xl sm:gap-3"
        aria-label="SkyCred home"
      >
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-gold-400 shadow-lg shadow-violet-900/50">
          <CloudGlyph className="h-5 w-5 text-ink" />
        </span>
        <span className="text-[15px] font-extrabold tracking-[0.24em] text-white sm:text-lg">SKYCRED</span>
      </a>

      <span className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-300 sm:px-3 sm:text-[11px]">
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70 motion-safe:animate-ping" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        Live Weather
      </span>
    </header>
  )
}
