import { useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import SearchBar from './components/SearchBar.jsx'
import PopularCities from './components/PopularCities.jsx'
import WeatherSkeleton from './components/WeatherSkeleton.jsx'
import WeatherCard from './components/WeatherCard.jsx'
import ErrorState from './components/ErrorState.jsx'
import { ClientWeatherError, requestWeather } from './lib/api.js'
import { track } from './lib/analytics.js'
import { getWeatherStatus } from './lib/weatherStatus.js'

export const DEFAULT_CITY = 'Mumbai'
export const POPULAR_CITIES = [
  'Mumbai',
  'Delhi',
  'Bengaluru',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Pune',
  'Ahmedabad',
  'New York',
  'London',
]

const REQUEST_TIMEOUT_MS = 12000

function normalizeInput(value) {
  return value.replace(/\s+/g, ' ').trim()
}

export default function App() {
  const [weather, setWeather] = useState(null)
  const [phase, setPhase] = useState('loading') // loading | success | error
  const [error, setError] = useState(null)
  const [input, setInput] = useState('')
  const [validation, setValidation] = useState('')
  const [activeCity, setActiveCity] = useState(null)
  const [loadingCity, setLoadingCity] = useState(DEFAULT_CITY)
  const [requestedCity, setRequestedCity] = useState(DEFAULT_CITY)

  const requestIdRef = useRef(0)
  const abortRef = useRef(null)
  const inFlightRef = useRef(null)
  const bootRef = useRef(false)
  const lastMethodRef = useRef('default')

  const runSearch = useCallback(async (rawCity, method = 'manual') => {
    const city = normalizeInput(rawCity)
    if (!city) {
      setValidation('Please enter a city name.')
      return
    }
    // Prevent duplicate requests for a city that is already being fetched.
    if (inFlightRef.current && inFlightRef.current.toLowerCase() === city.toLowerCase()) {
      return
    }

    lastMethodRef.current = method
    setValidation('')

    // Supersede any in-flight request; only the latest request may update the UI.
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const id = ++requestIdRef.current
    inFlightRef.current = city

    setLoadingCity(city)
    setRequestedCity(city)
    setPhase('loading')
    setError(null)

    const startedAt = performance.now()
    track('weather_api_requested', { selected_city: city, search_method: method })

    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, REQUEST_TIMEOUT_MS)

    try {
      const data = await requestWeather(city, { signal: controller.signal })
      if (id !== requestIdRef.current) return

      const durationMs = Math.round(performance.now() - startedAt)
      const status = getWeatherStatus(data)
      const resolvedName = data.location.name || city
      const matchedPopular =
        POPULAR_CITIES.find((c) => c.toLowerCase() === resolvedName.toLowerCase()) ||
        POPULAR_CITIES.find((c) => c.toLowerCase() === city.toLowerCase()) ||
        null

      setWeather(data)
      setActiveCity(matchedPopular)
      setPhase('success')

      track('weather_data_loaded', {
        selected_city: resolvedName,
        search_method: method,
        api_status: 'success',
        request_duration_ms: durationMs,
        weather_status_category: status.primary.key,
      })
      track('weather_loading_completed', {
        selected_city: resolvedName,
        api_status: 'success',
        request_duration_ms: durationMs,
      })
      track('recommendation_displayed', {
        selected_city: resolvedName,
        weather_status_category: status.primary.key,
      })
    } catch (err) {
      // Stale or superseded request: ignore completely.
      if (id !== requestIdRef.current) return
      if (err?.name === 'AbortError' && !timedOut) return

      const durationMs = Math.round(performance.now() - startedAt)
      const failure = timedOut
        ? new ClientWeatherError('timeout', 'Weather data is taking longer than expected. Please retry.')
        : err instanceof ClientWeatherError
          ? err
          : new ClientWeatherError('server_error', 'Unable to retrieve weather data at the moment.')

      setError({ code: failure.code, message: failure.message })
      setPhase('error')
      // Note: the previously loaded weather is intentionally not shown as current.

      track('weather_data_failed', {
        selected_city: city,
        search_method: method,
        api_status: 'failure',
        error_category: failure.code,
        request_duration_ms: durationMs,
      })
      track('weather_loading_completed', {
        selected_city: city,
        api_status: 'failure',
        request_duration_ms: durationMs,
      })
    } finally {
      clearTimeout(timer)
      if (inFlightRef.current === city) inFlightRef.current = null
    }
  }, [])

  // Initial launch: fetch Mumbai's live weather automatically.
  useEffect(() => {
    if (bootRef.current) return
    bootRef.current = true
    track('app_opened')
    track('default_weather_requested', { selected_city: DEFAULT_CITY, search_method: 'default' })
    runSearch(DEFAULT_CITY, 'default')
  }, [runSearch])

  useEffect(() => () => abortRef.current?.abort(), [])

  function handleSubmit(event) {
    event.preventDefault()
    const city = normalizeInput(input)
    if (!city) {
      setValidation('Please enter a city name.')
      setError(null)
      return
    }
    setInput(city)
    setValidation('')
    track('city_search_submitted', { selected_city: city, search_method: 'manual' })
    runSearch(city, 'manual')
  }

  function handlePopularSelect(city) {
    setInput(city)
    setValidation('')
    track('popular_city_clicked', { selected_city: city, search_method: 'popular' })
    runSearch(city, 'popular')
  }

  function handleRetry() {
    runSearch(requestedCity, lastMethodRef.current || 'manual')
  }

  const status = weather ? getWeatherStatus(weather) : null

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 pb-10 sm:px-6 lg:max-w-4xl lg:px-8">
      <Header />

      <main className="flex-1">
        <section aria-labelledby="hero-heading" className="pt-2 sm:pt-3">
          <h1
            id="hero-heading"
            className="max-w-2xl text-[32px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]"
          >
            Check the sky&rsquo;s{' '}
            <span className="bg-gradient-to-r from-gold-200 via-gold-400 to-violet-400 bg-clip-text text-transparent">
              credit score
            </span>{' '}
            before you step out.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/55 sm:text-base">
            Live conditions for any city, translated into a simple sky status and straight-to-the-point advice.
          </p>
        </section>

        <div className="mt-7">
          <SearchBar
            value={input}
            onChange={(value) => {
              setInput(value)
              if (validation) setValidation('')
            }}
            onSubmit={handleSubmit}
            loading={phase === 'loading'}
            validation={validation}
            loadingCity={loadingCity}
          />
        </div>

        <PopularCities cities={POPULAR_CITIES} activeCity={activeCity} onSelect={handlePopularSelect} />

        <div className="mt-8" aria-live="polite">
          {phase === 'loading' ? <WeatherSkeleton city={loadingCity} /> : null}
          {phase === 'error' && error ? (
            <ErrorState error={error} city={requestedCity} onRetry={handleRetry} />
          ) : null}
          {phase === 'success' && weather && status ? <WeatherCard weather={weather} status={status} /> : null}
        </div>
      </main>

      <footer className="mt-10 space-y-1 text-center text-xs leading-relaxed text-white/35">
        <p>Live weather data from WeatherAPI.com · Refreshed on every check.</p>
        <p>SkyCred provides informational guidance only, not official safety or emergency alerts.</p>
      </footer>
    </div>
  )
}
