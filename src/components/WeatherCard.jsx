import { useEffect, useState } from 'react'
import { CloudGlyph, ClockIcon } from './icons.jsx'
import Indicators from './Indicators.jsx'
import StatusCard from './StatusCard.jsx'
import { formatLocalTime, formatTemp, isNumber } from '../lib/format.js'

export default function WeatherCard({ weather, status }) {
  const { location, current } = weather
  const condition = current.condition ?? {}
  const [iconFailed, setIconFailed] = useState(false)

  useEffect(() => {
    setIconFailed(false)
  }, [condition.icon])

  const region = location.region && location.region.toLowerCase() !== (location.name || '').toLowerCase() ? location.region : null
  const placeLine = [region, location.country].filter(Boolean).join(', ')
  const localTime = formatLocalTime(location.localtime)
  const lastUpdated = formatLocalTime(current.last_updated)

  const tempC = isNumber(current.temp_c) ? Math.round(current.temp_c) : null
  const feelsLike = formatTemp(current.feelslike_c)
  const showIcon = Boolean(condition.icon) && !iconFailed

  return (
    <article className="animate-fadeUp relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-panelSoft to-panel p-5 shadow-violet sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-gold-400/10 blur-3xl"
      />

      {/* Location + condition */}
      <div className="relative flex items-start justify-between gap-3 sm:gap-6">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-300/80">Current Weather</p>
          <h2 className="mt-1 break-words text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            {location.name}
          </h2>
          {placeLine ? <p className="mt-1 break-words text-sm text-white/60">{placeLine}</p> : null}
          {localTime ? (
            <p className="mt-2 inline-flex items-start gap-1.5 text-xs text-white/45">
              <ClockIcon className="mt-px h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="sr-only">Local time: </span>
                {localTime}
              </span>
            </p>
          ) : null}
        </div>

        <div className="flex w-20 shrink-0 flex-col items-center text-center sm:w-32">
          {showIcon ? (
            <img
              src={condition.icon}
              alt=""
              width="80"
              height="80"
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setIconFailed(true)}
              className="h-16 w-16 motion-safe:animate-floaty object-contain drop-shadow-[0_8px_20px_rgba(168,85,247,0.35)] sm:h-24 sm:w-24"
            />
          ) : (
            <span
              role="img"
              aria-label={condition.text ? `Weather icon unavailable for ${condition.text}` : 'Weather icon unavailable'}
              className="grid h-16 w-16 place-items-center rounded-full bg-violet-500/15 ring-1 ring-violet-400/25 sm:h-24 sm:w-24"
            >
              <CloudGlyph className="h-8 w-8 text-violet-300 sm:h-10 sm:w-10" />
            </span>
          )}
          <p className="mt-1.5 break-words text-xs font-semibold leading-snug text-white/75 sm:text-sm">
            {condition.text || 'Condition unavailable'}
          </p>
        </div>
      </div>

      {/* Temperature */}
      <div className="relative mt-6 sm:mt-7">
        {tempC !== null ? (
          <p className="flex items-start text-[68px] font-extrabold leading-[0.9] tracking-tighter text-white sm:text-[96px]">
            <span>
              {tempC}
              <span className="align-top text-3xl font-bold text-white/70 sm:text-5xl">°C</span>
            </span>
          </p>
        ) : (
          <p className="text-2xl font-bold text-white/50 sm:text-3xl">Data unavailable</p>
        )}

        <p className="mt-3 text-sm text-white/60 sm:text-base">
          {feelsLike ? (
            <>
              Feels like <span className="font-bold text-white">{feelsLike}</span>
            </>
          ) : (
            <>
              Feels like <span className="font-medium text-white/45">data unavailable</span>
            </>
          )}
        </p>
      </div>

      {/* Smart weather status */}
      <div className="relative mt-6">
        <StatusCard status={status} />
      </div>

      {/* Indicators */}
      <div className="relative mt-4 sm:mt-5">
        <Indicators current={current} />
      </div>

      {lastUpdated ? (
        <p className="relative mt-5 text-right text-[11px] text-white/35">
          Last updated by WeatherAPI at {lastUpdated} local time
        </p>
      ) : null}
    </article>
  )
}
