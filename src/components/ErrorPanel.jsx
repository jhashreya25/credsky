import { RefreshCw, WifiOff, SearchX, TimerOff, TriangleAlert } from 'lucide-react'

const ERROR_ICONS = {
  network: WifiOff,
  upstream_unreachable: WifiOff,
  city_not_found: SearchX,
  timeout: TimerOff,
}

export default function ErrorPanel({ error, city, onRetry }) {
  const Icon = ERROR_ICONS[error?.code] || TriangleAlert

  return (
    <section role="alert" aria-live="assertive" className="reveal border-t border-white/[0.12] pt-9" style={{ '--d': '0ms' }}>
      <div className="flex flex-col items-start gap-6 sm:flex-row">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/[0.18] text-white/75">
          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
        </span>

        <div className="min-w-0">
          <p className="eyebrow">No reading</p>
          <h2 className="mt-2 font-display text-[2.1rem] leading-[1.05] text-white [overflow-wrap:anywhere] sm:text-[2.6rem]">
            Couldn&rsquo;t read the sky over {city}
          </h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/70 sm:text-base">{error?.message}</p>
          {error?.code === 'network' ? (
            <p className="mt-2 text-[13px] text-white/45">
              Reconnect and try again — earlier readings are never shown as current.
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold-400 px-5 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-gold-300 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060a14]"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Try again
            </button>
            <span className="text-[13px] text-white/45">Or check another city above.</span>
          </div>
        </div>
      </div>
    </section>
  )
}
