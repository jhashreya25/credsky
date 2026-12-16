import { useCallback, useEffect, useRef, useState } from 'react'
import TopBar from './components/TopBar.jsx'
import SearchBar from './components/SearchBar.jsx'
import CityChips from './components/CityChips.jsx'
import SkyScene from './components/SkyScene.jsx'
import WeatherStage from './components/WeatherStage.jsx'
import WeatherSkeleton from './components/WeatherSkeleton.jsx'
import ErrorPanel from './components/ErrorPanel.jsx'
import { ClientWeatherError, requestWeather } from './lib/api.js'
import { track } from './lib/analytics.js'
import { getWeatherStatus } from './lib/weatherStatus.js'
import { NEUTRAL_SCENE, getSkyScene } from './lib/skyScene.js'
import { formatClock, formatTemp } from './lib/format.js'
import { DEFAULT_CITY, POPULAR_CITIES } from './lib/cities.js'

const REQUEST_TIMEOUT_MS = 12000
const DEFAULT_TITLE = 'SkyCred — Check the sky’s credit score before you step out.'

function popularMatchFor(city) {
  const normalized = city.trim().toLowerCase()
  return POPULAR_CITIES.find((candidate) => candidate.toLowerCase() === normalized) || null
}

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
    // Drop stale content immediately so the header and chips never describe a previous city.
    setWeather(null)
    setActiveCity(popularMatchFor(city))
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
        popularMatchFor(resolvedName) || popularMatchFor(city) || null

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
      setWeather(null)
      setActiveCity(null)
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

  // Keep the browser tab title in sync with the live reading.
  useEffect(() => {
    if (weather?.location?.name && weather?.current) {
      const reading = formatTemp(weather.current.temp_c)
      document.title = `${weather.location.name}${reading ? ` · ${reading}` : ''} — SkyCred`
    } else if (phase === 'error') {
      document.title = 'Weather unavailable — SkyCred'
    } else {
      document.title = DEFAULT_TITLE
    }
  }, [weather, phase])

  function handleSubmit(event) {
    event.preventDefault()
    const city = normalizeInput(input)
    if (!city) {
      setValidation('Please enter a city name.')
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

  const scene = weather ? getSkyScene(weather) : NEUTRAL_SCENE
  const status = weather ? getWeatherStatus(weather) : null
  const clock = weather?.location?.localtime ? formatClock(weather.location.localtime) : null
  const locationLine = weather?.location?.name && clock ? `${weather.location.name} · ${clock} local` : null

  return (
    <div className="relative min-h-screen text-white">
      <SkyScene scene={scene} />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1180px] flex-col px-5 sm:px-8 lg:px-10">
        <TopBar phase={phase} locationLine={locationLine} />

        <main className="flex-1 pb-8">
          <section aria-labelledby="hero-heading" className="reveal pt-5 sm:pt-9 lg:pt-7" style={{ '--d': '0ms' }}>
            <h1
              id="hero-heading"
              className="max-w-[22ch] font-display text-[2.55rem] leading-[1.03] tracking-[-0.015em] text-white sm:text-[3.6rem] lg:text-[4.05rem]"
            >
              Check the sky&rsquo;s <em className="italic text-gold-300">credit score</em> before you step out.
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/60 sm:mt-5 sm:text-base">
              Live conditions, a candid sky verdict and what to wear, carry or skip — wherever you are.
            </p>

            <div className="mt-7 max-w-2xl sm:mt-8 lg:mt-7">
              <SearchBar
                value={input}
                onChange={(value) => {
                  setInput(value)
                  if (validation) setValidation('')
                }}
                onSubmit={handleSubmit}
                loading={phase === 'loading'}
                validation={validation}
              />
            </div>

            <CityChips cities={POPULAR_CITIES} activeCity={activeCity} onSelect={handlePopularSelect} />
          </section>

          <div className="mt-10 sm:mt-12 lg:mt-10" aria-live="polite">
            {phase === 'loading' ? <WeatherSkeleton city={loadingCity} /> : null}

            {phase === 'error' && error ? (
              <ErrorPanel error={error} city={requestedCity} onRetry={handleRetry} />
            ) : null}

            {phase === 'success' && weather && status ? (
              <WeatherStage
                key={`${weather.location.name}-${weather.current.last_updated ?? ''}`}
                weather={weather}
                status={status}
                scene={scene}
              />
            ) : null}
          </div>
        </main>

        <footer className="flex flex-col gap-1 border-t border-white/[0.08] py-6 text-[12px] leading-relaxed text-white/50 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p>Live data from WeatherAPI.com · Refreshed on every check.</p>
          <p>Informational guidance only — not official safety or emergency alerts.</p>
        </footer>
      </div>
    </div>
  )
}
