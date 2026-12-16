/**
 * Hand-built SVG condition illustrations — one cohesive set that replaces the
 * generic stock weather PNGs while staying driven by WeatherAPI condition data.
 */

function Cloud({ id, x = 0, y = 0, scale = 1, from = '#fbfdff', to = '#b6c9e0', opacity = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <defs>
        <linearGradient id={id} x1="0" y1="10" x2="0" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        <circle cx="64" cy="78" r="34" />
        <circle cx="104" cy="54" r="44" />
        <circle cx="148" cy="74" r="36" />
        <rect x="30" y="78" width="148" height="34" rx="17" />
      </g>
    </g>
  )
}

function Sparkle({ x, y, s = 1, o = 0.9, className = '', delay = '0s' }) {
  return (
    <path
      className={className}
      style={{ animationDelay: delay }}
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="#f6eedb"
      fillOpacity={o}
      d="M0-9c.9 5.6 1.7 6.4 7 9-5.3 2.6-6.1 3.4-7 9-.9-5.6-1.7-6.4-7-9 5.3-2.6 6.1-3.4 7-9Z"
    />
  )
}

function Rays({ cx, cy, inner, outer, count = 12, color = '#ffd98a', opacity = 0.85 }) {
  return (
    <g className="art-spin" style={{ transformOrigin: `${cx}px ${cy}px` }} stroke={color} strokeWidth="2.4" strokeLinecap="round" opacity={opacity}>
      {Array.from({ length: count }, (_, index) => {
        const angle = (index * (360 / count) * Math.PI) / 180
        const r2 = index % 2 === 0 ? outer : outer - (outer - inner) * 0.32
        return (
          <line
            key={index}
            x1={cx + Math.cos(angle) * inner}
            y1={cy + Math.sin(angle) * inner}
            x2={cx + Math.cos(angle) * r2}
            y2={cy + Math.sin(angle) * r2}
          />
        )
      })}
    </g>
  )
}

function Drops({ items, color = '#9bd4ff' }) {
  return items.map((drop, index) => (
    <g key={index} className="art-drop" style={{ animationDelay: `${drop.delay ?? index * 0.32}s` }}>
      <line
        x1={drop.x}
        y1={drop.y}
        x2={drop.x - (drop.slant ?? 7)}
        y2={drop.y + drop.len}
        stroke={color}
        strokeWidth={drop.width ?? 4.5}
        strokeLinecap="round"
        opacity={drop.opacity ?? 0.95}
      />
    </g>
  ))
}

function Flakes({ items }) {
  return items.map((flake, index) => (
    <g key={index} className="art-flake" style={{ animationDelay: `${flake.delay ?? index * 0.4}s` }}>
      <g transform={`translate(${flake.x} ${flake.y}) scale(${flake.s ?? 1})`} stroke="#e3efff" strokeWidth="2.2" strokeLinecap="round" opacity={flake.o ?? 0.95}>
        <line x1="-8" y1="0" x2="8" y2="0" />
        <line x1="-4" y1="-6.9" x2="4" y2="6.9" />
        <line x1="-4" y1="6.9" x2="4" y2="-6.9" />
      </g>
    </g>
  ))
}

function Art({ label, children }) {
  return (
    <svg viewBox="0 0 220 220" role="img" aria-label={label} className="h-auto w-full overflow-visible">
      {children}
    </svg>
  )
}

function ClearDay() {
  return (
    <Art label="Clear sunny sky">
      <defs>
        <radialGradient id="ca-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.5" />
          <stop offset="0.6" stopColor="#ffd98a" stopOpacity="0.13" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ca-sun" cx="40%" cy="36%" r="68%">
          <stop offset="0" stopColor="#fff7dc" />
          <stop offset="0.5" stopColor="#ffd26c" />
          <stop offset="1" stopColor="#ed9c2c" />
        </radialGradient>
      </defs>
      <circle cx="110" cy="110" r="106" fill="url(#ca-halo)" />
      <Rays cx={110} cy={110} inner={76} outer={96} />
      <circle cx="110" cy="110" r="58" fill="url(#ca-sun)" />
      <circle cx="110" cy="110" r="58" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      <ellipse cx="92" cy="90" rx="20" ry="10" transform="rotate(-28 92 90)" fill="rgba(255,255,255,0.28)" />
    </Art>
  )
}

function ClearNight() {
  return (
    <Art label="Clear night sky with crescent moon">
      <defs>
        <radialGradient id="cn-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#f6eedb" stopOpacity="0.3" />
          <stop offset="0.55" stopColor="#f6eedb" stopOpacity="0.08" />
          <stop offset="1" stopColor="#f6eedb" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cn-moon" x1="48" y1="44" x2="162" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e2d2ab" />
        </linearGradient>
        <mask id="cn-mask">
          <rect width="220" height="220" fill="black" />
          <circle cx="102" cy="114" r="60" fill="white" />
          <circle cx="130" cy="94" r="52" fill="black" />
        </mask>
      </defs>
      <circle cx="110" cy="110" r="104" fill="url(#cn-halo)" />
      <rect width="220" height="220" fill="url(#cn-moon)" mask="url(#cn-mask)" />
      <Sparkle x={172} y={62} s={1.15} className="art-twinkle" />
      <Sparkle x={54} y={72} s={0.7} o={0.8} className="art-twinkle" delay="-1.6s" />
      <Sparkle x={178} y={146} s={0.8} o={0.75} className="art-twinkle" delay="-2.8s" />
      <circle cx="88" cy="40" r="1.8" fill="#f6eedb" opacity="0.7" />
      <circle cx="164" cy="108" r="1.5" fill="#f6eedb" opacity="0.55" />
      <circle cx="42" cy="120" r="1.5" fill="#f6eedb" opacity="0.5" />
    </Art>
  )
}

function PartlyDay() {
  return (
    <Art label="Partly cloudy sky">
      <defs>
        <radialGradient id="pd-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.5" />
          <stop offset="0.65" stopColor="#ffd98a" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pd-sun" cx="40%" cy="36%" r="68%">
          <stop offset="0" stopColor="#fff7dc" />
          <stop offset="0.5" stopColor="#ffd26c" />
          <stop offset="1" stopColor="#ed9c2c" />
        </radialGradient>
      </defs>
      <circle cx="82" cy="80" r="80" fill="url(#pd-halo)" />
      <Rays cx={82} cy={80} inner={42} outer={58} count={12} />
      <circle cx="82" cy="80" r="36" fill="url(#pd-sun)" />
      <Cloud id="pd-cloud" x={26} y={68} scale={0.9} from="#fbfdff" to="#b3c8e2" />
    </Art>
  )
}

function PartlyNight() {
  return (
    <Art label="Partly cloudy night sky">
      <defs>
        <radialGradient id="pn-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#f6eedb" stopOpacity="0.28" />
          <stop offset="1" stopColor="#f6eedb" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pn-moon" x1="50" y1="40" x2="126" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e2d2ab" />
        </linearGradient>
        <mask id="pn-mask">
          <rect width="220" height="220" fill="black" />
          <circle cx="86" cy="74" r="40" fill="white" />
          <circle cx="104" cy="62" r="34" fill="black" />
        </mask>
      </defs>
      <circle cx="86" cy="76" r="72" fill="url(#pn-halo)" />
      <rect width="220" height="220" fill="url(#pn-moon)" mask="url(#pn-mask)" />
      <Sparkle x={162} y={52} s={0.9} className="art-twinkle" />
      <Sparkle x={50} y={118} s={0.6} o={0.7} className="art-twinkle" delay="-2s" />
      <Cloud id="pn-cloud" x={32} y={72} scale={0.88} from="#eef3fc" to="#8ea4c6" />
    </Art>
  )
}

function Cloudy() {
  return (
    <Art label="Cloudy sky">
      <Cloud id="cl-back" x={-4} y={30} scale={0.72} from="#dfe8f4" to="#9db2cc" opacity={0.55} />
      <Cloud id="cl-front" x={26} y={64} scale={0.88} from="#fbfdff" to="#b0c5df" />
    </Art>
  )
}

function Rain() {
  return (
    <Art label="Rain falling from clouds">
      <Cloud id="rn-cloud" x={26} y={14} scale={0.88} from="#eaf2fb" to="#8fa6c6" />
      <Drops
        items={[
          { x: 76, y: 126, len: 26, delay: 0 },
          { x: 108, y: 128, len: 30, delay: 0.35 },
          { x: 140, y: 126, len: 24, delay: 0.7 },
          { x: 164, y: 124, len: 22, delay: 0.2, opacity: 0.7 },
          { x: 92, y: 126, len: 18, delay: 0.55, opacity: 0.65 },
        ]}
      />
    </Art>
  )
}

function Thunder() {
  return (
    <Art label="Thunderstorm with lightning">
      <defs>
        <linearGradient id="th-bolt" x1="0" y1="110" x2="0" y2="206" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe39a" />
          <stop offset="1" stopColor="#f2b23a" />
        </linearGradient>
      </defs>
      <Cloud id="th-cloud" x={22} y={12} scale={0.9} from="#c9cff0" to="#666ba0" />
      <Drops
        items={[
          { x: 62, y: 126, len: 22, width: 3.6, opacity: 0.55, delay: 0.2 },
          { x: 166, y: 126, len: 22, width: 3.6, opacity: 0.55, delay: 0.6 },
        ]}
        color="#a9c5f0"
      />
      <path
        className="art-bolt"
        d="M120 110 86 168h24l-14 38 50-58h-26l16-38Z"
        fill="url(#th-bolt)"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </Art>
  )
}

function Snow() {
  return (
    <Art label="Snowfall">
      <Cloud id="sn-cloud" x={24} y={12} scale={0.88} from="#f5f9ff" to="#a5bcd9" />
      <Flakes
        items={[
          { x: 74, y: 146, s: 1.05, delay: 0 },
          { x: 112, y: 162, s: 0.9, delay: 0.5 },
          { x: 148, y: 140, s: 1, delay: 0.95 },
          { x: 88, y: 186, s: 0.8, delay: 1.3 },
          { x: 134, y: 190, s: 0.75, delay: 0.3 },
        ]}
      />
    </Art>
  )
}

function Mist() {
  return (
    <Art label="Mist and fog">
      <Cloud id="mi-cloud" x={34} y={22} scale={0.78} from="#e8eef6" to="#a7b5c8" opacity={0.5} />
      <g stroke="#dbe4ee" strokeLinecap="round" fill="none">
        <line className="art-mist" x1="44" y1="144" x2="168" y2="144" strokeWidth="5" opacity="0.75" />
        <line className="art-mist art-mist--slow" x1="28" y1="162" x2="148" y2="162" strokeWidth="4.4" opacity="0.5" />
        <line className="art-mist" x1="66" y1="180" x2="190" y2="180" strokeWidth="4" opacity="0.42" />
        <line className="art-mist art-mist--slow" x1="46" y1="196" x2="136" y2="196" strokeWidth="3.6" opacity="0.3" />
      </g>
    </Art>
  )
}

const VARIANTS = {
  'clear-day': ClearDay,
  'clear-night': ClearNight,
  'partly-day': PartlyDay,
  'partly-night': PartlyNight,
  cloudy: Cloudy,
  rain: Rain,
  thunder: Thunder,
  snow: Snow,
  mist: Mist,
}

export default function ConditionArt({ variant = 'cloudy', className = '' }) {
  const Artwork = VARIANTS[variant] || Cloudy
  return (
    <div className={`condition-art art-float ${className}`}>
      <Artwork />
    </div>
  )
}
