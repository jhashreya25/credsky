import { AlertIcon, OfflineIcon, RefreshIcon } from './icons.jsx'

function iconForCode(code) {
  if (code === 'network' || code === 'upstream_unreachable') return OfflineIcon
  return AlertIcon
}

export default function ErrorState({ error, city, onRetry }) {
  const Icon = iconForCode(error?.code)
  const isNetwork = error?.code === 'network'

  return (
    <section
      role="alert"
      aria-live="assertive"
      className="animate-fadeUp rounded-[28px] border border-rose-400/20 bg-panel p-5 shadow-violet sm:p-8"
    >
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/25">
          <Icon className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
            Couldn&rsquo;t check the sky{city ? ` for ${city}` : ''}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-white/70 sm:text-[15px]">{error?.message}</p>
          {isNetwork ? (
            <p className="mt-1.5 text-xs text-white/45">
              Reconnect and try again. No previous weather is being shown as current.
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 pl-0 sm:pl-16">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500 px-5 text-sm font-extrabold text-ink shadow-glow transition hover:brightness-105 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-200 focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
        >
          <RefreshIcon className="h-4 w-4" />
          Try again
        </button>
        <span className="text-xs text-white/40">You can also search for another city above.</span>
      </div>
    </section>
  )
}
