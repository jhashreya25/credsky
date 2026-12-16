import { LoaderCircle } from 'lucide-react'

export default function WeatherSkeleton({ city }) {
  return (
    <section aria-busy="true" aria-live="polite">
      <span className="sr-only">Reading the sky over {city}…</span>

      <div aria-hidden="true">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            <div className="shimmer h-2.5 w-32 rounded-sm" />
            <div className="shimmer h-11 w-52 max-w-full rounded-md sm:h-14 sm:w-72" />
            <div className="shimmer h-3 w-44 max-w-full rounded-sm" />
          </div>
          <span className="flex shrink-0 items-center gap-2 pt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
            Reading sky
          </span>
        </div>

        <div className="mt-6 h-px bg-white/[0.1]" />

        <div className="mt-8 grid gap-11 lg:grid-cols-12 lg:gap-0">
          <div className="lg:col-span-7 lg:pr-10">
            <div className="flex items-end justify-between gap-3">
              <div className="shimmer h-24 w-44 rounded-lg sm:h-36 sm:w-64" />
              <div className="shimmer h-20 w-20 rounded-full sm:h-36 sm:w-36" />
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              <div className="shimmer h-4 w-28 rounded-sm" />
              <div className="shimmer h-4 w-32 rounded-sm" />
            </div>
            <div className="mt-9 space-y-3 border-l-2 border-white/[0.12] pl-6">
              <div className="shimmer h-2.5 w-24 rounded-sm" />
              <div className="shimmer h-8 w-56 max-w-full rounded-md" />
              <div className="shimmer h-4 w-full max-w-sm rounded-sm" />
              <div className="shimmer h-3 w-40 rounded-sm" />
            </div>
          </div>

          <div className="space-y-7 lg:col-span-5 lg:border-l lg:border-white/[0.12] lg:pl-10">
            <div className="shimmer h-2.5 w-24 rounded-sm" />
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex items-center justify-between gap-6 border-b border-white/[0.08] pb-6 last:border-0">
                <div className="space-y-3">
                  <div className="shimmer h-3 w-20 rounded-sm" />
                  <div className="shimmer h-7 w-24 rounded-md" />
                  <div className="shimmer h-3 w-28 rounded-sm" />
                </div>
                <div className="shimmer h-20 w-20 rounded-full sm:h-24 sm:w-24" />
              </div>
            ))}
          </div>
        </div>

        <p className="mt-8 text-sm text-white/50">
          Reading the sky over <span className="text-white/85">{city}</span>…
        </p>
      </div>
    </section>
  )
}
