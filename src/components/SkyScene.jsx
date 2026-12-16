import { useMemo } from 'react'

/* Deterministic pseudo-random generator so particle layouts are stable between renders. */
function createRandom(seed) {
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

const round = (value, digits = 2) => Number(value.toFixed(digits))

function buildStars() {
  const random = createRandom(4217)
  return Array.from({ length: 64 }, (_, index) => {
    const size = round(0.9 + random() * 1.9)
    const max = round(0.3 + random() * 0.65)
    return {
      id: index,
      x: round(random() * 100),
      y: round(random() * 70),
      size,
      min: round(max * 0.18),
      max,
      duration: round(3 + random() * 5.5),
      delay: round(-random() * 9),
    }
  })
}

const CLOUD_TUNING = {
  neutral: { count: 1, minW: 26, maxW: 34, minO: 0.05, maxO: 0.08, minBlur: 28, maxBlur: 36, minDur: 260, maxDur: 300, topMin: 12, topMax: 24 },
  clear: { count: 1, minW: 22, maxW: 32, minO: 0.045, maxO: 0.08, minBlur: 26, maxBlur: 34, minDur: 260, maxDur: 340, topMin: 12, topMax: 30 },
  partly: { count: 4, minW: 20, maxW: 42, minO: 0.1, maxO: 0.2, minBlur: 12, maxBlur: 24, minDur: 170, maxDur: 280, topMin: 4, topMax: 44 },
  cloudy: { count: 7, minW: 26, maxW: 54, minO: 0.15, maxO: 0.28, minBlur: 12, maxBlur: 26, minDur: 150, maxDur: 260, topMin: 2, topMax: 52 },
  rain: { count: 7, minW: 26, maxW: 58, minO: 0.13, maxO: 0.25, minBlur: 14, maxBlur: 28, minDur: 130, maxDur: 230, topMin: 0, topMax: 48 },
  thunder: { count: 8, minW: 28, maxW: 60, minO: 0.15, maxO: 0.3, minBlur: 14, maxBlur: 30, minDur: 120, maxDur: 220, topMin: 0, topMax: 46 },
  snow: { count: 6, minW: 24, maxW: 52, minO: 0.12, maxO: 0.24, minBlur: 14, maxBlur: 26, minDur: 150, maxDur: 260, topMin: 2, topMax: 46 },
  mist: { count: 3, minW: 30, maxW: 52, minO: 0.05, maxO: 0.1, minBlur: 30, maxBlur: 44, minDur: 200, maxDur: 300, topMin: 18, topMax: 58 },
}

function buildClouds(family) {
  const tuning = CLOUD_TUNING[family] || CLOUD_TUNING.neutral
  const random = createRandom(900 + tuning.count * 17 + family.length * 131)
  return Array.from({ length: tuning.count }, (_, index) => {
    const duration = Math.round(tuning.minDur + random() * (tuning.maxDur - tuning.minDur))
    return {
      id: index,
      top: round(tuning.topMin + random() * (tuning.topMax - tuning.topMin), 1),
      width: round(tuning.minW + random() * (tuning.maxW - tuning.minW), 1),
      opacity: round(tuning.minO + random() * (tuning.maxO - tuning.minO), 3),
      blur: Math.round(tuning.minBlur + random() * (tuning.maxBlur - tuning.minBlur)),
      duration,
      delay: -Math.round(random() * duration),
      rest: round(6 + random() * 70, 1),
      flip: random() > 0.6,
    }
  })
}

function buildRain(count) {
  const random = createRandom(1201 + count)
  return Array.from({ length: count }, (_, index) => ({
    id: index,
    x: round(random() * 104, 2),
    length: round(12 + random() * 16, 1),
    duration: round(0.55 + random() * 0.55, 2),
    delay: round(-random() * 1.1, 2),
    opacity: round(0.16 + random() * 0.3, 2),
    width: round(1 + random() * 0.6, 1),
  }))
}

function buildSnow(count) {
  const random = createRandom(751 + count)
  return Array.from({ length: count }, (_, index) => ({
    id: index,
    x: round(random() * 100, 2),
    size: round(1.8 + random() * 3.2, 1),
    duration: round(9 + random() * 10, 1),
    delay: round(-random() * 19, 1),
    drift: round(-8 + random() * 16, 1),
    opacity: round(0.45 + random() * 0.45, 2),
  }))
}

const STARS = buildStars()

function CloudShape() {
  return (
    <svg viewBox="0 0 200 110" className="h-auto w-full" aria-hidden="true">
      <path
        fill="currentColor"
        d="M47 102c-21 0-37-13-37-31 0-15 11-27 27-30 4-22 23-37 47-37 21 0 38 12 46 30 5-3 11-4 17-4 19 0 34 12 37 30 14 3 24 13 24 25 0 12-11 17-25 17H47Z"
      />
    </svg>
  )
}

export default function SkyScene({ scene }) {
  const { family, period, rainCount = 0, snowCount = 0 } = scene

  const clouds = useMemo(() => buildClouds(family), [family])
  const rain = useMemo(() => buildRain(rainCount), [rainCount])
  const snow = useMemo(() => buildSnow(snowCount), [snowCount])

  return (
    <div className="sky" data-family={family} data-period={period} aria-hidden="true">
      <div className="sky__glow" />

      {period === 'night' || family === 'neutral' ? (
        <div className="sky__stars">
          {STARS.map((star) => (
            <span
              key={star.id}
              className="star"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                '--min': star.min,
                '--max': star.max,
                '--dur': `${star.duration}s`,
                '--delay': `${star.delay}s`,
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="sky__sun" />

      <svg className="sky__moon" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <radialGradient id="sky-moon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#f6eedb" stopOpacity="0.34" />
            <stop offset="0.45" stopColor="#f6eedb" stopOpacity="0.1" />
            <stop offset="1" stopColor="#f6eedb" stopOpacity="0" />
          </radialGradient>
          <mask id="sky-moon-mask">
            <rect width="200" height="200" fill="black" />
            <circle cx="96" cy="104" r="46" fill="white" />
            <circle cx="118" cy="90" r="42" fill="black" />
          </mask>
        </defs>
        <circle cx="100" cy="100" r="98" fill="url(#sky-moon-glow)" />
        <rect width="200" height="200" fill="#f5edd9" mask="url(#sky-moon-mask)" />
      </svg>

      <div className="sky__clouds">
        {clouds.map((cloud) => (
          <div
            key={cloud.id}
            className="sky__cloud"
            style={{
              top: `${cloud.top}%`,
              width: `clamp(220px, ${cloud.width}vw, 860px)`,
              opacity: cloud.opacity,
              filter: `blur(${cloud.blur}px)`,
              '--dur': `${cloud.duration}s`,
              '--delay': `${cloud.delay}s`,
              '--rest': `${cloud.rest}%`,
              '--flip': cloud.flip ? '-1' : '1',
            }}
          >
            <CloudShape />
          </div>
        ))}
      </div>

      <div className="sky__fog sky__fog--a" />
      <div className="sky__fog sky__fog--b" />
      <div className="sky__fog sky__fog--c" />

      {rain.length > 0 ? (
        <div className="sky__rain">
          {rain.map((drop) => (
            <span
              key={drop.id}
              className="rain-drop"
              style={{
                left: `${drop.x}%`,
                height: `${drop.length}vh`,
                width: `${drop.width}px`,
                opacity: drop.opacity,
                '--dur': `${drop.duration}s`,
                '--delay': `${drop.delay}s`,
              }}
            />
          ))}
        </div>
      ) : null}

      {snow.length > 0 ? (
        <div className="sky__snow">
          {snow.map((flake) => (
            <span
              key={flake.id}
              className="snow-flake"
              style={{
                left: `${flake.x}%`,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                '--o': flake.opacity,
                '--dur': `${flake.duration}s`,
                '--delay': `${flake.delay}s`,
                '--drift': `${flake.drift}vw`,
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="sky__flash" />
      <div className="sky__scrim" />
      <div className="sky__grain" />
    </div>
  )
}
