import { fetchWeather, WeatherError, MESSAGES } from '../server/weather.js'

/**
 * Vercel Serverless Function
 * GET /api/weather?city=Mumbai
 *
 * Proxies WeatherAPI.com so the WEATHER_API_KEY never reaches the browser.
 */
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'GET') {
    res.status(405).json({ error: { code: 'method_not_allowed', message: 'Method not allowed.' } })
    return
  }

  const rawCity = Array.isArray(req.query?.city) ? req.query.city[0] : req.query?.city

  try {
    const data = await fetchWeather(typeof rawCity === 'string' ? rawCity : '', process.env.WEATHER_API_KEY)
    res.status(200).json(data)
  } catch (err) {
    const known = err instanceof WeatherError
    if (!known) {
      console.error('[skycred] Unexpected error in /api/weather:', err?.message)
    }
    res.status(known ? err.status : 500).json({
      error: {
        code: known ? err.code : 'server_error',
        message: known ? err.publicMessage : MESSAGES.fallback,
      },
    })
  }
}
