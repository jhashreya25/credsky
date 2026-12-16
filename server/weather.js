/**
 * Server-side WeatherAPI client.
 * The API key is only ever read from the server environment (WEATHER_API_KEY)
 * and never returned to the browser.
 */

const API_BASE = 'https://api.weatherapi.com/v1/current.json'
const REQUEST_TIMEOUT_MS = 8000
const MAX_CITY_LENGTH = 100

export class WeatherError extends Error {
  /**
   * @param {string} code machine-readable error category
   * @param {string} publicMessage safe, user-facing message
   * @param {number} status HTTP status returned by our API
   */
  constructor(code, publicMessage, status = 502) {
    super(publicMessage)
    this.name = 'WeatherError'
    this.code = code
    this.publicMessage = publicMessage
    this.status = status
  }
}

export const MESSAGES = {
  cityRequired: 'Please enter a city name.',
  cityNotFound: 'City not found. Please check the spelling and try again.',
  serviceUnavailable: 'Weather service is temporarily unavailable.',
  serviceBusy: 'Weather service is temporarily busy. Please try again later.',
  timeout: 'Weather data is taking longer than expected. Please retry.',
  fallback: 'Unable to retrieve weather data at the moment.',
  network: 'Unable to connect. Please check your internet connection.',
}

/** WeatherAPI error codes that indicate an authentication / subscription problem. */
const AUTH_ERROR_CODES = new Set([2004, 2006, 2008, 2009, 2010, 1001, 1002])
const QUOTA_ERROR_CODES = new Set([2007, 2005])

export function normalizeCity(input) {
  if (typeof input !== 'string') return ''
  return input.replace(/\s+/g, ' ').trim()
}

function asString(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function asNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function normalizeIconUrl(value) {
  const raw = asString(value)
  if (!raw) return null
  if (raw.startsWith('//')) return `https:${raw}`
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  return null
}

/** Extract only the fields SkyCred needs, converting missing values to null (never 0). */
export function sanitizeWeather(payload) {
  const loc = payload?.location ?? {}
  const cur = payload?.current ?? {}
  const cond = cur?.condition ?? {}

  const data = {
    location: {
      name: asString(loc.name),
      region: asString(loc.region),
      country: asString(loc.country),
      localtime: asString(loc.localtime),
    },
    current: {
      temp_c: asNumber(cur.temp_c),
      feelslike_c: asNumber(cur.feelslike_c),
      humidity: asNumber(cur.humidity),
      wind_kph: asNumber(cur.wind_kph),
      wind_deg: asNumber(cur.wind_degree ?? cur.wind_deg),
      wind_dir: asString(cur.wind_dir),
      uv: asNumber(cur.uv),
      is_day: asNumber(cur.is_day),
      precip_mm: asNumber(cur.precip_mm),
      last_updated: asString(cur.last_updated),
      condition: {
        text: asString(cond.text),
        code: typeof cond.code === 'number' && Number.isFinite(cond.code) ? cond.code : null,
        icon: normalizeIconUrl(cond.icon),
      },
    },
    source: 'WeatherAPI.com',
  }

  if (!data.location.name) {
    throw new WeatherError('invalid_response', MESSAGES.fallback, 502)
  }
  return data
}

/**
 * Fetch current weather for a city from WeatherAPI.com.
 * @param {string} rawCity
 * @param {string | undefined} apiKey
 * @returns {Promise<ReturnType<typeof sanitizeWeather>>}
 */
export async function fetchWeather(rawCity, apiKey) {
  const city = normalizeCity(rawCity)
  if (!city) throw new WeatherError('city_required', MESSAGES.cityRequired, 400)
  if (city.length > MAX_CITY_LENGTH) {
    throw new WeatherError('city_not_found', MESSAGES.cityNotFound, 404)
  }

  if (!apiKey || !String(apiKey).trim()) {
    console.error('[skycred] WEATHER_API_KEY is not configured')
    throw new WeatherError('server_config', MESSAGES.serviceUnavailable, 503)
  }

  const params = new URLSearchParams({ key: String(apiKey).trim(), q: city, aqi: 'no' })
  const url = `${API_BASE}?${params.toString()}`

  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  let response
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    })
  } catch (err) {
    if (timedOut) throw new WeatherError('timeout', MESSAGES.timeout, 504)
    console.error('[skycred] WeatherAPI network error:', err?.message)
    throw new WeatherError('upstream_unreachable', MESSAGES.serviceUnavailable, 502)
  } finally {
    clearTimeout(timer)
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const apiCode = typeof payload?.error?.code === 'number' ? payload.error.code : null

    if (apiCode === 1006 || apiCode === 1003 || response.status === 400) {
      if (apiCode === 1003 && !city) throw new WeatherError('city_required', MESSAGES.cityRequired, 400)
      throw new WeatherError('city_not_found', MESSAGES.cityNotFound, 404)
    }
    if (apiCode !== null && QUOTA_ERROR_CODES.has(apiCode)) {
      console.error('[skycred] WeatherAPI quota/rate limit reached:', apiCode)
      throw new WeatherError('quota_exceeded', MESSAGES.serviceBusy, 429)
    }
    if (apiCode !== null && AUTH_ERROR_CODES.has(apiCode)) {
      // Never log or return the key itself.
      console.error('[skycred] WeatherAPI authentication/configuration error:', apiCode)
      throw new WeatherError('auth_error', MESSAGES.serviceUnavailable, 503)
    }
    if (response.status === 429) {
      throw new WeatherError('quota_exceeded', MESSAGES.serviceBusy, 429)
    }
    console.error('[skycred] WeatherAPI upstream failure, HTTP status:', response.status)
    throw new WeatherError('upstream_error', MESSAGES.fallback, 502)
  }

  if (!payload) throw new WeatherError('invalid_response', MESSAGES.fallback, 502)
  return sanitizeWeather(payload)
}
