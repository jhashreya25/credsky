import { Droplet, Wind, Sun } from 'lucide-react'
import HumidityGauge from './HumidityGauge.jsx'
import WindCompass from './WindCompass.jsx'
import UvScale from './UvScale.jsx'
import {
  formatHumidity,
  formatHumidityWord,
  formatUv,
  formatWind,
  formatWindDirection,
  formatWindWord,
  getUvBand,
  isNumber,
} from '../lib/format.js'

function Value({ text }) {
  if (text) {
    return <span className="text-[27px] font-medium leading-none tracking-tight text-white tabular-nums sm:text-[31px]">{text}</span>
  }
  return <span className="text-[15px] font-normal leading-none text-white/45">Data unavailable</span>
}

export default function InstrumentConsole({ current, readings }) {
  const hasHumidity = isNumber(current.humidity)
  const hasWind = isNumber(current.wind_kph)
  const hasWindDeg = isNumber(current.wind_deg)
  const hasUv = isNumber(current.uv)

  const humidityText = hasHumidity && isNumber(readings.humidity) ? formatHumidity(readings.humidity) : null
  const windText = hasWind && isNumber(readings.wind) ? formatWind(readings.wind) : null
  const uvText = hasUv && isNumber(readings.uv) ? formatUv(readings.uv) : null

  const windWord = hasWind ? formatWindWord(current.wind_kph) : null
  const windDir = formatWindDirection(current.wind_deg, current.wind_dir)
  const uvBand = hasUv ? getUvBand(current.uv) : null

  const windNote = hasWind
    ? [windWord, windDir ? `from ${windDir}` : null].filter(Boolean).join(' · ')
    : 'Wind speed not returned'

  return (
    <section aria-label="Current readings" className="flex flex-col">
      <p className="eyebrow">The readings</p>

      <div className="mt-2 flex items-center justify-between gap-4 border-b border-white/[0.1] py-5 sm:gap-6">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[13px] font-medium text-white/70">
            <Droplet className="h-3.5 w-3.5 text-[#8ed1ff]" strokeWidth={1.75} aria-hidden="true" />
            Humidity
          </p>
          <p className="mt-2.5">
            <Value text={humidityText} />
          </p>
          <p className="mt-2 text-xs text-white/45">
            {hasHumidity ? formatHumidityWord(current.humidity) : 'Humidity not returned'}
          </p>
        </div>
        <HumidityGauge value={readings.humidity} available={hasHumidity} />
      </div>

      <div className="flex items-center justify-between gap-4 border-b border-white/[0.1] py-5 sm:gap-6">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[13px] font-medium text-white/70">
            <Wind className="h-3.5 w-3.5 text-[#6fe3d0]" strokeWidth={1.75} aria-hidden="true" />
            Wind
          </p>
          <p className="mt-2.5">
            <Value text={windText} />
          </p>
          <p className="mt-2 text-xs text-white/45">{windNote}</p>
        </div>
        <WindCompass
          degrees={readings.windDeg}
          available={hasWind && hasWindDeg}
          label={
            hasWind && hasWindDeg
              ? `Wind compass pointing to ${windDir || `${Math.round(current.wind_deg)} degrees`} at ${formatWind(current.wind_kph)}`
              : 'Wind direction unavailable'
          }
        />
      </div>

      <div className="flex items-center justify-between gap-3 py-5 pb-0 sm:gap-6">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[13px] font-medium text-white/70">
            <Sun className="h-3.5 w-3.5 text-gold-300" strokeWidth={1.75} aria-hidden="true" />
            UV index
          </p>
          <p className="mt-2.5">
            <Value text={uvText} />
          </p>
          <p className="mt-2 text-xs text-white/45">
            {hasUv && uvBand ? `${uvBand.label} exposure` : 'UV index not returned'}
          </p>
        </div>
        <UvScale value={readings.uv} available={hasUv} />
      </div>
    </section>
  )
}
