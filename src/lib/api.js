/**
 * Client-side request helper for the SkyCred backend.
 * The browser only ever talks to /api/weather — never to WeatherAPI directly.
 */

export class ClientWeatherError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'ClientWeatherError'
    this.code = code
  }
}

export async function requestWeather(city, { signal } = {}) {
  let response
  try {
    response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
      cache: 'no-store',
    })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    throw new ClientWeatherError('network', 'Unable to connect. Please check your internet connection.')
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok || body?.error) {
    throw new ClientWeatherError(
      body?.error?.code || 'server_error',
      body?.error?.message || 'Unable to retrieve weather data at the moment.',
    )
  }

  if (!body?.location || !body?.current) {
    throw new ClientWeatherError('invalid_response', 'Unable to retrieve weather data at the moment.')
  }

  return body
}
