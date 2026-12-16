import { Check } from 'lucide-react'

export default function CityChips({ cities, activeCity, onSelect }) {
  return (
    <section aria-labelledby="popular-cities-heading" className="mt-6">
      <div className="flex items-center gap-4">
        <h2 id="popular-cities-heading" className="eyebrow whitespace-nowrap">
          Popular cities
        </h2>
        <span className="h-px flex-1 bg-white/[0.1]" aria-hidden="true" />
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-white/30 sm:inline">
          Tap to read the sky
        </span>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2">
        {cities.map((city) => {
          const isActive = Boolean(activeCity) && activeCity.toLowerCase() === city.toLowerCase()
          return (
            <li key={city}>
              <button
                type="button"
                onClick={() => onSelect(city)}
                aria-pressed={isActive}
                className={[
                  'group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-[7px] text-[13px] font-medium transition-all duration-300',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060a14]',
                  isActive
                    ? 'border-gold-400/90 bg-gold-400/[0.13] text-gold-200'
                    : 'border-white/[0.14] bg-white/[0.035] text-white/70 hover:-translate-y-px hover:border-white/30 hover:bg-white/[0.07] hover:text-white active:translate-y-0',
                ].join(' ')}
              >
                {isActive ? (
                  <Check className="h-3.5 w-3.5 text-gold-300" strokeWidth={2.5} aria-hidden="true" />
                ) : null}
                {city}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
