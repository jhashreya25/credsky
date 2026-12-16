import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fetchWeather, WeatherError } from './server/weather.js'

/**
 * Local development equivalent of the Vercel serverless function `api/weather.js`.
 * Keeps WEATHER_API_KEY server-side while running `vite dev`.
 */
function devWeatherApi(env) {
  return {
    name: 'skycred-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/weather', async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: { code: 'method_not_allowed', message: 'Method not allowed.' } }))
          return
        }
        const url = new URL(req.url || '', 'http://localhost')
        const city = url.searchParams.get('city') || ''
        try {
          const data = await fetchWeather(city, env.WEATHER_API_KEY)
          res.statusCode = 200
          res.end(JSON.stringify(data))
        } catch (err) {
          const isKnown = err instanceof WeatherError
          if (!isKnown) console.error('[skycred] Unexpected weather error:', err?.message)
          res.statusCode = isKnown ? err.status : 500
          res.end(
            JSON.stringify({
              error: {
                code: isKnown ? err.code : 'server_error',
                message: isKnown ? err.publicMessage : 'Unable to retrieve weather data at the moment.',
              },
            }),
          )
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), devWeatherApi(env)],
    server: { port: 5173, host: true },
    build: { outDir: 'dist', sourcemap: false },
  }
})
