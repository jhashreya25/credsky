import { CheckIcon } from './icons.jsx'

export default function PopularCities({ cities, activeCity, onSelect }) {
  return (
    <section aria-labelledby="popular-cities-heading" className="mt-7">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="popular-cities-heading"
          className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/45"
        >
          Popular Cities
        </h2>
        <span className="text-[11px] text-white/30">Tap to check</span>
      </div>

      <ul className="mt-3 flex flex-wrap gap-2">
        {cities.map((city) => {
          const isActive = Boolean(activeCity) && activeCity.toLowerCase() === city.toLowerCase()
          return (
            <li key={city}>
              <button
                type="button"
                onClick={() => onSelect(city)}
                aria-pressed={isActive}
                className={[
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-ink',
                  isActive
                    ? 'border-gold-400 bg-gold-400/15 text-gold-200 shadow-[0_0_0_1px_rgba(245,197,66,0.35),0_10px_24px_-14px_rgba(245,197,66,0.8)]'
                    : 'border-white/10 bg-white/[0.04] text-white/70 hover:border-white/25 hover:bg-white/[0.08] hover:text-white',
                ].join(' ')}
              >
                {isActive ? <CheckIcon className="h-3.5 w-3.5 text-gold-300" /> : null}
                {city}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
