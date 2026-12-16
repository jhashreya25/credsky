import { DropletIcon, SunIcon, WindIcon } from './icons.jsx'
import { formatHumidity, formatUv, formatWind } from '../lib/format.js'

export default function Indicators({ current }) {
  const items = [
    {
      key: 'humidity',
      label: 'Humidity',
      icon: <DropletIcon className="h-4 w-4" />,
      accent: 'text-sky-300',
      value: formatHumidity(current.humidity),
    },
    {
      key: 'wind',
      label: 'Wind',
      icon: <WindIcon className="h-4 w-4" />,
      accent: 'text-teal-300',
      value: formatWind(current.wind_kph),
    },
    {
      key: 'uv',
      label: 'UV Index',
      icon: <SunIcon className="h-4 w-4" />,
      accent: 'text-amber-300',
      value: formatUv(current.uv),
    },
  ]

  return (
    <dl className="grid grid-cols-3 gap-2 sm:gap-3">
      {items.map((item) => (
        <div
          key={item.key}
          className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 sm:p-4"
        >
          <dt className="flex flex-col gap-1.5 text-[11px] font-medium text-white/50 sm:flex-row sm:items-center sm:gap-2 sm:text-xs">
            <span
              aria-hidden="true"
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.06] ${item.accent}`}
            >
              {item.icon}
            </span>
            <span>{item.label}</span>
          </dt>
          <dd
            className={`mt-2 break-words ${
              item.value ? 'text-sm font-bold text-white sm:text-xl' : 'text-xs font-medium text-white/45 sm:text-sm'
            }`}
          >
            {item.value ?? 'Data unavailable'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
