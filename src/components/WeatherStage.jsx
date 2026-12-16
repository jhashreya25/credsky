import { MapPin, Clock } from 'lucide-react'
import ConditionArt from './ConditionArt.jsx'
import Verdict from './Verdict.jsx'
import InstrumentConsole from './InstrumentConsole.jsx'
import { useCountUp } from '../lib/hooks.js'
import { formatLocalTime, formatShortTime, formatTemp, isNumber } from '../lib/format.js'
import { getConditionArt } from '../lib/skyScene.js'

export default function WeatherStage({ weather, status, scene }) {
  const { location, current } = weather

  const temp = useCountUp(current.temp_c, 1050)
  const feels = useCountUp(current.feelslike_c, 1050)
  const humidity = useCountUp(current.humidity, 1000)
  const wind = useCountUp(current.wind_kph, 1000)
  const windDeg = useCountUp(current.wind_deg, 1000)
  const uv = useCountUp(current.uv, 1000)
  const readings = { temp, feels, humidity, wind, windDeg, uv }

  const art = getConditionArt(scene)
  const region =
    location.region && location.region.toLowerCase() !== (location.name || '').toLowerCase() ? location.region : null
  const placeLine = [region, location.country].filter(Boolean).join(', ')
  const localTime = formatLocalTime(location.localtime)
  const lastUpdated = formatShortTime(current.last_updated)
  const condition = current.condition ?? {}

  const hasTemp = isNumber(current.temp_c)
  const displayTemp = hasTemp ? Math.round(isNumber(temp) ? temp : current.temp_c) : null
  const feelsValue = isNumber(feels) ? feels : current.feelslike_c
  const feelsText = isNumber(feelsValue) ? formatTemp(feelsValue) : null

  return (
    <article>
      <header className="reveal" style={{ '--d': '0ms' }}>
        <p className="eyebrow flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Current conditions
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-2">
          <h2 className="font-display text-[clamp(2rem,10.2vw,3rem)] leading-[0.95] tracking-[-0.015em] text-white [overflow-wrap:anywhere] sm:text-[3.8rem] lg:text-[4.4rem]">
            {location.name}
          </h2>
          {placeLine ? (
            <p className="pb-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/50 sm:pb-2.5">
              {placeLine}
            </p>
          ) : null}
        </div>
        {localTime ? (
          <p className="mt-3 flex items-center gap-2 text-[13px] text-white/55">
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>
              <span className="sr-only">Local time: </span>
              {localTime}
            </span>
          </p>
        ) : null}
      </header>

      <div className="mt-6 h-px bg-white/[0.12]" aria-hidden="true" />

      <div className="mt-7 grid gap-11 lg:grid-cols-12 lg:gap-0 lg:pt-1">
        <div className="lg:col-span-7 lg:pr-10 xl:pr-14">
          <div className="flex items-end justify-between gap-2 sm:gap-6">
            <div className="reveal min-w-0" style={{ '--d': '90ms' }}>
              {displayTemp !== null ? (
                <p className="font-display text-[clamp(6rem,26vw,11.6rem)] leading-[0.8] tracking-[-0.03em] text-white tabular-nums">
                  {displayTemp}
                  <span className="ml-1 align-top font-display text-[0.3em] leading-none text-white/65">°C</span>
                </p>
              ) : (
                <p className="font-display text-[2.5rem] leading-tight text-white/60">Data unavailable</p>
              )}
            </div>

            <div className="reveal shrink-0 pb-1 sm:pb-3" style={{ '--d': '180ms' }}>
              <ConditionArt variant={art} className="w-[96px] sm:w-[168px] lg:w-[192px]" />
            </div>
          </div>

          <div
            className="reveal mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[15px] sm:text-base"
            style={{ '--d': '240ms' }}
          >
            <p className="font-medium text-white/95">{condition.text || 'Condition unavailable'}</p>
            <span className="hidden h-1 w-1 rounded-full bg-white/30 sm:inline-block" aria-hidden="true" />
            <p className="text-white/60">
              {feelsText ? (
                <>
                  Feels like <span className="font-medium text-white/90">{feelsText}</span>
                </>
              ) : (
                <>
                  Feels like <span className="text-white/45">data unavailable</span>
                </>
              )}
            </p>
          </div>

          <Verdict status={status} />
        </div>

        <div
          className="reveal lg:col-span-5 lg:border-l lg:border-white/[0.12] lg:pl-10 xl:pl-12"
          style={{ '--d': '260ms' }}
        >
          <InstrumentConsole current={current} readings={readings} />
        </div>
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-t border-white/[0.1] pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
        <span>Source · WeatherAPI.com</span>
        {lastUpdated ? <span>Updated {lastUpdated} local</span> : null}
      </footer>
    </article>
  )
}
