/**
 * Smart Weather Status System
 * ------------------------------------------------------------------
 * Translates WeatherAPI current-conditions values into a creative
 * status + actionable recommendation.
 *
 * Priority (highest first):
 *   1. Thunderstorm
 *   2. Extreme heat or strong wind
 *   3. Rain
 *   4. High UV exposure
 *   5. Temperature-based comfort
 *
 * Rules are informational only and are NOT official weather alerts.
 */

/** WeatherAPI condition codes for thundery weather. */
export const THUNDERSTORM_CODES = new Set([1087, 1273, 1276, 1279, 1282])

/** WeatherAPI condition codes for rain / drizzle / showers / sleet. */
export const RAIN_CODES = new Set([
  1063, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1204, 1207, 1240, 1243,
  1246, 1249, 1252,
])

export const WIND_WARNING_KPH = 40
export const UV_ALERT_THRESHOLD = 6
export const EXTREME_HEAT_C = 35
export const FREEZE_FRAME_MAX_C = 5
export const SWEATER_WEATHER_MAX_C = 15
export const SKY_APPROVED_MAX_C = 28
export const HEAT_MODE_MAX_C = 35

const TONE_STYLES = {
  storm: 'from-indigo-600 via-violet-700 to-slate-900',
  heat: 'from-orange-500 via-rose-600 to-purple-900',
  wind: 'from-teal-500 via-cyan-700 to-indigo-900',
  rain: 'from-sky-500 via-blue-700 to-indigo-900',
  uv: 'from-amber-400 via-orange-500 to-purple-800',
  freeze: 'from-sky-500 via-indigo-600 to-violet-900',
  sweater: 'from-violet-500 via-purple-700 to-fuchsia-900',
  approved: 'from-emerald-500 via-teal-600 to-violet-800',
  heatMode: 'from-amber-400 via-orange-500 to-rose-700',
  unavailable: 'from-slate-600 via-slate-700 to-slate-900',
}

export const STATUS = {
  storm: {
    key: 'storm',
    title: 'Storm Alert',
    icon: '⛈️',
    recommendation: 'Seek appropriate shelter and avoid unnecessary outdoor activities.',
    tone: 'storm',
    priority: 1,
    order: 1,
  },
  heatAlert: {
    key: 'heat_alert',
    title: 'Heat Alert',
    icon: '🔥',
    recommendation: 'Limit strenuous outdoor activities.',
    tone: 'heat',
    priority: 2,
    order: 2,
  },
  windWarning: {
    key: 'wind_warning',
    title: 'Wind Warning',
    icon: '💨',
    recommendation: 'Be cautious during outdoor activities.',
    tone: 'wind',
    priority: 2,
    order: 3,
  },
  rainCheck: {
    key: 'rain_check',
    title: 'Rain Check',
    icon: '🌧️',
    recommendation: 'Carry an umbrella or raincoat.',
    tone: 'rain',
    priority: 3,
    order: 4,
  },
  uvAlert: {
    key: 'uv_alert',
    title: 'UV Alert',
    icon: '🧴',
    recommendation: 'Use sun protection before heading outdoors.',
    tone: 'uv',
    priority: 4,
    order: 5,
  },
  freezeFrame: {
    key: 'freeze_frame',
    title: 'Freeze Frame',
    icon: '🥶',
    recommendation: 'Bone-chilling cold — bundle up tight.',
    tone: 'freeze',
    priority: 5,
    order: 6,
  },
  sweaterWeather: {
    key: 'sweater_weather',
    title: 'Sweater Weather',
    icon: '🧥',
    recommendation: 'Carry an extra layer before stepping out.',
    tone: 'sweater',
    priority: 5,
    order: 7,
  },
  skyApproved: {
    key: 'sky_approved',
    title: 'Sky Approved',
    icon: '🌤️',
    recommendation: 'Comfortable weather to head outside.',
    tone: 'approved',
    priority: 5,
    order: 8,
  },
  heatMode: {
    key: 'heat_mode',
    title: 'Heat Mode',
    icon: '☀️',
    recommendation: 'Stay hydrated and avoid prolonged sun exposure.',
    tone: 'heatMode',
    priority: 5,
    order: 9,
  },
  unavailable: {
    key: 'unavailable',
    title: 'Sky Status Unavailable',
    icon: '🛰️',
    recommendation: 'Essential weather details are missing, so no outdoor recommendation can be made right now.',
    tone: 'unavailable',
    priority: 9,
    order: 10,
  },
}

export function toneGradient(tone) {
  return TONE_STYLES[tone] || TONE_STYLES.unavailable
}

function num(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** Returns the temperature-based comfort status for a feels-like value. */
export function comfortStatusFor(feelsLikeC) {
  if (feelsLikeC <= FREEZE_FRAME_MAX_C) return STATUS.freezeFrame
  if (feelsLikeC <= SWEATER_WEATHER_MAX_C) return STATUS.sweaterWeather
  if (feelsLikeC <= SKY_APPROVED_MAX_C) return STATUS.skyApproved
  if (feelsLikeC <= HEAT_MODE_MAX_C) return STATUS.heatMode
  return STATUS.heatAlert
}

/**
 * Derive the smart weather status.
 * @param {{current?: object} | null} weather sanitized API payload
 * @returns {{primary: object, warnings: object[]}}
 */
export function getWeatherStatus(weather) {
  const current = weather?.current
  if (!current) return { primary: STATUS.unavailable, warnings: [] }

  const feelsLike = num(current.feelslike_c)
  const wind = num(current.wind_kph)
  const uv = num(current.uv)
  const code = num(current.condition?.code)
  const text = typeof current.condition?.text === 'string' ? current.condition.text.toLowerCase() : ''

  const isThunderstorm = (code !== null && THUNDERSTORM_CODES.has(code)) || /thunder|storm/.test(text)
  const isRain = (code !== null && RAIN_CODES.has(code)) || /rain|drizzle|shower|sleet/.test(text)

  const triggers = []
  if (isThunderstorm) triggers.push(STATUS.storm)
  if (feelsLike !== null && feelsLike > EXTREME_HEAT_C) triggers.push(STATUS.heatAlert)
  if (wind !== null && wind >= WIND_WARNING_KPH) triggers.push(STATUS.windWarning)
  if (isRain) triggers.push(STATUS.rainCheck)
  if (uv !== null && uv >= UV_ALERT_THRESHOLD) triggers.push(STATUS.uvAlert)
  if (feelsLike !== null) {
    const comfort = comfortStatusFor(feelsLike)
    if (!triggers.some((t) => t.key === comfort.key)) triggers.push(comfort)
  }

  if (triggers.length === 0) return { primary: STATUS.unavailable, warnings: [] }

  triggers.sort((a, b) => a.priority - b.priority || a.order - b.order)

  const [primary, ...rest] = triggers
  // Comfort labels are only shown when they win; hazards stay as additional warnings.
  const warnings = rest.filter((t) => t.priority < 5)

  return { primary, warnings }
}
