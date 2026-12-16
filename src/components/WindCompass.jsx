import { isNumber } from '../lib/format.js'

const C = 54

const TICKS = Array.from({ length: 24 }, (_, index) => {
  const major = index % 6 === 0
  const angle = (index * 15 * Math.PI) / 180
  const inner = major ? 38.5 : 41.5
  const outer = 45.5
  return (
    <line
      key={index}
      x1={C + Math.sin(angle) * inner}
      y1={C - Math.cos(angle) * inner}
      x2={C + Math.sin(angle) * outer}
      y2={C - Math.cos(angle) * outer}
      stroke={major ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.15)'}
      strokeWidth={major ? 1.5 : 1}
      strokeLinecap="round"
    />
  )
})

const CARDINALS = [
  { label: 'N', x: 54, y: 24.5, color: '#f5c542' },
  { label: 'E', x: 82.5, y: 55, color: 'rgba(255,255,255,0.42)' },
  { label: 'S', x: 54, y: 85.5, color: 'rgba(255,255,255,0.42)' },
  { label: 'W', x: 25.5, y: 55, color: 'rgba(255,255,255,0.42)' },
]

export default function WindCompass({ degrees, available, label }) {
  const hasDirection = available && isNumber(degrees)
  const rotation = hasDirection ? ((degrees % 360) + 360) % 360 : 0

  return (
    <div
      className="relative h-[96px] w-[96px] shrink-0 sm:h-[108px] sm:w-[108px]"
      role="img"
      aria-label={label}
    >
      <svg viewBox="0 0 108 108" className="h-full w-full" aria-hidden="true">
        <circle cx="54" cy="54" r="51" fill="rgba(5,10,20,0.26)" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        {TICKS}
        {CARDINALS.map((point) => (
          <text
            key={point.label}
            x={point.x}
            y={point.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill={point.color}
            fontSize="8.5"
            fontWeight="500"
            fontFamily="'JetBrains Mono', ui-monospace, monospace"
          >
            {point.label}
          </text>
        ))}

        {hasDirection ? (
          <g
            className="compass-needle"
            style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '54px 54px' }}
          >
            <path d="M54 17 59 54 54 48.5 49 54Z" fill="#f5c542" />
            <path d="M54 91 59 54 54 59.5 49 54Z" fill="rgba(255,255,255,0.24)" />
          </g>
        ) : null}

        <circle cx="54" cy="54" r="3.2" fill="#0a1322" stroke="rgba(255,255,255,0.55)" strokeWidth="1.1" />
      </svg>
    </div>
  )
}
