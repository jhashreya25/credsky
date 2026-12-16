export function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

/** Round to at most one decimal place without trailing ".0". */
export function trimNumber(value) {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

export const EMPTY_VALUE = '—'

export function formatTemp(value) {
  return isNumber(value) ? `${Math.round(value)}°C` : null
}

export function formatHumidity(value) {
  return isNumber(value) ? `${Math.round(value)}%` : null
}

export function formatHumidityWord(value) {
  if (!isNumber(value)) return null
  if (value < 30) return 'Dry air'
  if (value <= 60) return 'Comfortable'
  if (value <= 75) return 'Noticeably humid'
  return 'Very humid'
}

export function formatWind(value) {
  return isNumber(value) ? `${trimNumber(value)} kph` : null
}

/** Beaufort-style descriptor for the wind reading. */
export function formatWindWord(value) {
  if (!isNumber(value)) return null
  if (value < 1) return 'Calm'
  if (value < 6) return 'Light air'
  if (value < 12) return 'Light breeze'
  if (value < 20) return 'Gentle breeze'
  if (value < 29) return 'Moderate breeze'
  if (value < 40) return 'Fresh breeze'
  if (value < 50) return 'Strong breeze'
  return 'Near gale'
}

/** Compass point for a wind bearing in degrees. */
export function formatWindDirection(degrees, direction) {
  if (typeof direction === 'string' && direction.trim()) return direction.trim()
  if (!isNumber(degrees)) return null
  const points = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  const index = Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16
  return points[index]
}

export function formatUv(value) {
  return isNumber(value) ? trimNumber(value) : null
}

/** WHO UV index bands used by the exposure scale. */
export const UV_BANDS = [
  { id: 'low', label: 'Low', color: '#6ee7a8', min: 0, max: 3 },
  { id: 'moderate', label: 'Moderate', color: '#f7d154', min: 3, max: 6 },
  { id: 'high', label: 'High', color: '#ffa25e', min: 6, max: 8 },
  { id: 'very-high', label: 'Very high', color: '#ff7b72', min: 8, max: 11 },
  { id: 'extreme', label: 'Extreme', color: '#c4a2ff', min: 11, max: Infinity },
]

export function getUvBand(value) {
  if (!isNumber(value)) return null
  const clamped = Math.max(0, value)
  return UV_BANDS.find((band) => clamped >= band.min && clamped < band.max) || UV_BANDS[UV_BANDS.length - 1]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Format WeatherAPI's `location.localtime` ("YYYY-MM-DD HH:MM") for display
 * in the city's own local time (no timezone conversion is applied).
 */
export function formatLocalTime(localtime) {
  if (typeof localtime !== 'string') return null
  const match = localtime.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/)
  if (!match) return localtime
  const [, year, month, day, hour, minute] = match
  const monthName = MONTHS[Number(month) - 1]
  if (!monthName) return localtime
  return `${Number(day)} ${monthName} ${year}, ${hour}:${minute}`
}

export function formatShortTime(localtime) {
  if (typeof localtime !== 'string') return null
  const match = localtime.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/)
  if (!match) return null
  const [, , , day, hour, minute] = match
  const shortMonth = MONTHS[Number(match[2]) - 1]
  return `${Number(day)} ${shortMonth}, ${hour}:${minute}`
}

export function formatClock(localtime) {
  if (typeof localtime !== 'string') return null
  const match = localtime.match(/[ T](\d{2}):(\d{2})/)
  return match ? `${match[1]}:${match[2]}` : null
}

export function formatLastUpdated(lastUpdated) {
  return formatShortTime(lastUpdated)
}

export { formatLocalTime as formatDateTime }
