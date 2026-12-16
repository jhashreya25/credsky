import { Droplet } from 'lucide-react'
import { isNumber } from '../lib/format.js'

/* 270° arc: bottom-left → over the top → bottom-right (r = 40, centre 52,52). */
const ARC = 'M 23.72 80.28 A 40 40 0 1 1 80.28 80.28'

export default function HumidityGauge({ value, available }) {
  const shown = available && isNumber(value)
  const percent = shown ? Math.min(100, Math.max(0, value)) : 0

  return (
    <div
      className="relative h-[96px] w-[96px] shrink-0 sm:h-[108px] sm:w-[108px]"
      role="img"
      aria-label={shown ? `Humidity gauge at ${Math.round(percent)} percent` : 'Humidity gauge unavailable'}
    >
      <svg viewBox="0 0 104 104" className="h-full w-full" aria-hidden="true">
        <circle cx="52" cy="52" r="27" fill="rgba(142,209,255,0.055)" />
        <path
          d={ARC}
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="4.5"
          strokeLinecap="round"
          pathLength="100"
        />
        <path
          d={ARC}
          fill="none"
          stroke="#8ed1ff"
          strokeWidth="4.5"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${percent} ${100 - percent}`}
          opacity={shown ? 1 : 0.22}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <Droplet className="h-[22px] w-[22px] text-[#8ed1ff]" strokeWidth={1.6} aria-hidden="true" />
      </div>
    </div>
  )
}
