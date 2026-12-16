import { UV_BANDS, getUvBand, isNumber } from '../lib/format.js'

const BAR_WIDTH = 28
const GAP = 10
const START_X = 8
const BASELINE = 58
const HEIGHTS = [13, 19, 25, 31, 37]

const BARS = UV_BANDS.map((band, index) => {
  const x = START_X + index * (BAR_WIDTH + GAP)
  return { ...band, x, center: x + BAR_WIDTH / 2, height: HEIGHTS[index] }
})

const VIEW_WIDTH = START_X * 2 + BARS.length * BAR_WIDTH + (BARS.length - 1) * GAP

export default function UvScale({ value, available }) {
  const hasReading = available && isNumber(value)
  const activeBand = hasReading ? getUvBand(value) : null
  const activeIndex = activeBand ? UV_BANDS.findIndex((band) => band.id === activeBand.id) : -1
  const markerX = activeIndex >= 0 ? BARS[activeIndex].center : 0

  return (
    <div
      className="w-[148px] shrink-0 sm:w-[188px]"
      role="img"
      aria-label={
        hasReading ? `UV exposure scale, index ${Math.round(value * 10) / 10}, ${activeBand.label}` : 'UV exposure scale unavailable'
      }
    >
      <svg viewBox={`0 0 ${VIEW_WIDTH} 74`} className="h-auto w-full overflow-visible" aria-hidden="true">
        {BARS.map((bar, index) => {
          const isActive = activeIndex >= 0 && index <= activeIndex
          const isCurrent = index === activeIndex
          return (
            <rect
              key={bar.id}
              x={bar.x}
              y={BASELINE - bar.height}
              width={BAR_WIDTH}
              height={bar.height}
              rx="3"
              fill={bar.color}
              opacity={hasReading ? (isActive ? (isCurrent ? 1 : 0.78) : 0.16) : 0.14}
              className="uv-bar"
            />
          )
        })}

        <text x={START_X} y="72" fill="rgba(255,255,255,0.38)" fontSize="7.5" fontFamily="'JetBrains Mono', ui-monospace, monospace">
          0
        </text>
        <text x={VIEW_WIDTH - START_X} y="72" textAnchor="end" fill="rgba(255,255,255,0.38)" fontSize="7.5" fontFamily="'JetBrains Mono', ui-monospace, monospace">
          11+
        </text>

        {hasReading ? (
          <g className="uv-marker" style={{ transform: `translateX(${markerX}px)` }}>
            <line x1="0" y1="4" x2="0" y2="54" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="0" cy="4" r="3" fill="#ffffff" />
          </g>
        ) : null}
      </svg>
    </div>
  )
}
