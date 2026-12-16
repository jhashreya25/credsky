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

export const STATUS = {
  storm: {
    key: 'storm',
    title: 'Storm Alert',
    icon: 'cloud-lightning',
    accent: '#b7a4ff',
    recommendation: 'Seek appropriate shelter and avoid unnecessary outdoor activities.',
    priority: 1,
    order: 1,
  },
  heatAlert: {
    key: 'heat_alert',
    title: 'Heat Alert',
    icon: 'flame',
    accent: '#ff9e64',
    recommendation: 'Limit strenuous outdoor activities.',
    priority: 2,
    order: 2,
  },
  windWarning: {
    key: 'wind_warning',
    title: 'Wind Warning',
    icon: 'wind',
    accent: '#6fe3d0',
    recommendation: 'Be cautious during outdoor activities.',
    priority: 2,
    order: 3,
  },
  rainCheck: {
    key: 'rain_check',
    title: 'Rain Check',
    icon: 'cloud-rain',
    accent: '#8fd3ff',
    recommendation: 'Carry an umbrella or raincoat.',
    priority: 3,
    order: 4,
  },
  uvAlert: {
    key: 'uv_alert',
    title: 'UV Alert',
    icon: 'sun',
    accent: '#f7c85a',
    recommendation: 'Use sun protection before heading outdoors.',
    priority: 4,
    order: 5,
  },
  freezeFrame: {
    key: 'freeze_frame',
    title: 'Freeze Frame',
    icon: 'snowflake',
    accent: '#9ed2ff',
    recommendation: 'Bone-chilling cold — bundle up tight.',
    priority: 5,
    order: 6,
  },
  sweaterWeather: {
    key: 'sweater_weather',
    title: 'Sweater Weather',
    icon: 'shirt',
    accent: '#c9b8ff',
    recommendation: 'Carry an extra layer before stepping out.',
    priority: 5,
    order: 7,
  },
  skyApproved: {
    key: 'sky_approved',
    title: 'Sky Approved',
    icon: 'cloud-sun',
    accent: '#f5c542',
    recommendation: 'Comfortable weather to head outside.',
    priority: 5,
    order: 8,
  },
  heatMode: {
    key: 'heat_mode',
    title: 'Heat Mode',
    icon: 'sun',
    accent: '#ffb86b',
    recommendation: 'Stay hydrated and avoid prolonged sun exposure.',
    priority: 5,
    order: 9,
  },
  unavailable: {
    key: 'unavailable',
    title: 'Sky Status Unavailable',
    icon: 'cloud-off',
    accent: '#a5b4c8',
    recommendation: 'Essential weather details are missing, so no outdoor recommendation can be made right now.',
    priority: 9,
    order: 10,
  },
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
