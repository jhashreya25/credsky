export function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

/** Round to at most one decimal place without trailing ".0". */
export function trimNumber(value) {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

const UNAVAILABLE = 'Data unavailable'
export const EMPTY_VALUE = '—'

export function formatTemp(value) {
  return isNumber(value) ? `${Math.round(value)}°C` : null
}

export function formatHumidity(value) {
  return isNumber(value) ? `${Math.round(value)}%` : null
}

export function formatWind(value) {
  return isNumber(value) ? `${trimNumber(value)} kph` : null
}

export function formatUv(value) {
  return isNumber(value) ? trimNumber(value) : null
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

export function formatLastUpdated(lastUpdated) {
  return formatLocalTime(lastUpdated)
}

export { UNAVAILABLE }
