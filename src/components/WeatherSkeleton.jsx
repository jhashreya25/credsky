function Block({ className = '' }) {
  return <div className={`skeleton ${className}`} />
}

export default function WeatherSkeleton({ city }) {
  return (
    <section
      aria-busy="true"
      aria-live="polite"
      className="relative overflow-hidden rounded-[28px] border border-white/10 bg-panel p-5 shadow-violet sm:p-8"
    >
      <span className="sr-only">Loading weather for {city}…</span>

      <div aria-hidden="true">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            <Block className="h-3 w-24" />
            <Block className="h-8 w-40 max-w-full sm:h-10 sm:w-56" />
            <Block className="h-3.5 w-48 max-w-full" />
            <Block className="h-3 w-36 max-w-full" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <Block className="h-16 w-16 rounded-full sm:h-20 sm:w-20" />
            <Block className="h-3 w-16" />
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <Block className="h-14 w-44 max-w-full rounded-2xl sm:h-20 sm:w-56" />
          <Block className="h-4 w-32" />
        </div>

        <Block className="mt-7 h-32 w-full rounded-2xl sm:h-28" />

        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <Block className="h-20 rounded-2xl sm:h-24" />
          <Block className="h-20 rounded-2xl sm:h-24" />
          <Block className="h-20 rounded-2xl sm:h-24" />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-white/50">
        <span className="h-2 w-2 rounded-full bg-gold-400 motion-safe:animate-pulse" />
        Fetching live weather for {city}…
      </div>
    </section>
  )
}
