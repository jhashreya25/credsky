import test from 'node:test'
import assert from 'node:assert/strict'
import { getWeatherStatus, STATUS } from '../src/lib/weatherStatus.js'
import {
  formatLocalTime,
  formatTemp,
  formatWind,
  formatHumidity,
  formatUv,
  formatWindWord,
  formatWindDirection,
  formatClock,
  formatShortTime,
  getUvBand,
} from '../src/lib/format.js'
import { getSkyScene, getConditionArt, NEUTRAL_SCENE } from '../src/lib/skyScene.js'
import { sanitizeWeather, normalizeCity, WeatherError } from '../server/weather.js'

function weather({ feelslike_c = 20, wind_kph = 10, uv = 2, code = 1000, text = 'Sunny', humidity = 50 } = {}) {
  return { current: { feelslike_c, wind_kph, uv, humidity, condition: { code, text } } }
}

test('TC-13: feels-like 3°C without hazards → Freeze Frame', () => {
  const { primary, warnings } = getWeatherStatus(weather({ feelslike_c: 3, uv: 1 }))
  assert.equal(primary.key, 'freeze_frame')
  assert.equal(warnings.length, 0)
})

test('TC-14: thunderstorm overrides general temperature status', () => {
  const { primary, warnings } = getWeatherStatus(weather({ feelslike_c: 22, code: 1276, text: 'Moderate or heavy rain with thunder' }))
  assert.equal(primary.key, 'storm')
  assert.ok(warnings.some((w) => w.key === 'rain_check'))
})

test('comfort thresholds', () => {
  assert.equal(getWeatherStatus(weather({ feelslike_c: 5 })).primary.key, 'freeze_frame')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 5.1 })).primary.key, 'sweater_weather')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 15 })).primary.key, 'sweater_weather')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 15.1 })).primary.key, 'sky_approved')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 28 })).primary.key, 'sky_approved')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 28.1 })).primary.key, 'heat_mode')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 35 })).primary.key, 'heat_mode')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 35.1 })).primary.key, 'heat_alert')
})

test('wind ≥ 40 kph and UV ≥ 6 trigger warnings with priority', () => {
  assert.equal(getWeatherStatus(weather({ feelslike_c: 22, wind_kph: 40, uv: 2 })).primary.key, 'wind_warning')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 22, wind_kph: 39.9, uv: 2 })).primary.key, 'sky_approved')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 22, wind_kph: 5, uv: 6 })).primary.key, 'uv_alert')
  const combo = getWeatherStatus(weather({ feelslike_c: 37, wind_kph: 45, uv: 8, code: 1183, text: 'Light rain' }))
  assert.equal(combo.primary.key, 'heat_alert')
  assert.deepEqual(combo.warnings.map((w) => w.key), ['wind_warning', 'rain_check', 'uv_alert'])
})

test('rain codes and rain text are detected', () => {
  assert.equal(getWeatherStatus(weather({ feelslike_c: 22, code: 1183, text: 'Light rain' })).primary.key, 'rain_check')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 22, code: 1240, text: 'Light rain shower' })).primary.key, 'rain_check')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 22, code: 1000, text: 'Patchy drizzle' })).primary.key, 'rain_check')
  assert.equal(getWeatherStatus(weather({ feelslike_c: 22, code: 1000, text: 'Sunny' })).primary.key, 'sky_approved')
})

test('missing essential data never yields a positive recommendation', () => {
  const none = getWeatherStatus({ current: { feelslike_c: null, wind_kph: null, uv: null, condition: { code: null, text: null } } })
  assert.equal(none.primary.key, 'unavailable')
  const windOnly = getWeatherStatus({ current: { feelslike_c: null, wind_kph: 50, uv: null, condition: {} } })
  assert.equal(windOnly.primary.key, 'wind_warning')
  assert.equal(windOnly.warnings.length, 0)
})

test('every status has icon, title and recommendation', () => {
  for (const s of Object.values(STATUS)) {
    assert.ok(s.icon && s.title && s.recommendation, `incomplete status ${s.key}`)
  }
})

test('formatters handle values and missing data', () => {
  assert.equal(formatTemp(-3.4), '-3°C')
  assert.equal(formatTemp(22.6), '23°C')
  assert.equal(formatTemp(0), '0°C')
  assert.equal(formatTemp(null), null)
  assert.equal(formatTemp(undefined), null)
  assert.equal(formatWind(8.34), '8.3 kph')
  assert.equal(formatWind(8), '8 kph')
  assert.equal(formatWind(null), null)
  assert.equal(formatHumidity(0), '0%')
  assert.equal(formatHumidity(86), '86%')
  assert.equal(formatHumidity(null), null)
  assert.equal(formatUv(0), '0')
  assert.equal(formatUv(6.5), '6.5')
  assert.equal(formatUv(null), null)
  assert.equal(formatLocalTime('2026-12-17 02:31'), '17 Dec 2026, 02:31')
  assert.equal(formatLocalTime(null), null)
})

test('normalizeCity trims and collapses spaces', () => {
  assert.equal(normalizeCity('  new   york  '), 'new york')
  assert.equal(normalizeCity('   '), '')
  assert.equal(normalizeCity(undefined), '')
})

test('sanitizeWeather maps fields and keeps missing values as null (not 0)', () => {
  const data = sanitizeWeather({
    location: { name: 'London', region: 'Greater London', country: 'United Kingdom', localtime: '2026-12-17 02:31' },
    current: { temp_c: 5, feelslike_c: 3, wind_kph: 8.3, uv: 0, precip_mm: 0, last_updated: '2026-12-17 02:15', condition: { text: 'Overcast', code: 1009, icon: '//cdn.weatherapi.com/weather/64x64/day/116.png' } },
  })
  assert.equal(data.location.name, 'London')
  assert.equal(data.current.temp_c, 5)
  assert.equal(data.current.humidity, null)
  assert.equal(data.current.uv, 0)
  assert.equal(data.current.condition.icon, 'https://cdn.weatherapi.com/weather/64x64/day/116.png')
  assert.equal(data.current.wind_deg, null)
  assert.equal(data.current.wind_dir, null)
  assert.equal(data.current.is_day, null)
  assert.throws(() => sanitizeWeather({ location: {}, current: {} }), WeatherError)
})

test('sanitizeWeather exposes wind bearing, compass direction and day flag when present', () => {
  const data = sanitizeWeather({
    location: { name: 'Mumbai' },
    current: {
      wind_kph: 14.4,
      wind_degree: 247,
      wind_dir: 'WSW',
      is_day: 0,
      humidity: 72,
      uv: 0,
      condition: { text: 'Clear', code: 1000, icon: '//cdn.weatherapi.com/weather/64x64/night/113.png' },
    },
  })
  assert.equal(data.current.wind_deg, 247)
  assert.equal(data.current.wind_dir, 'WSW')
  // WeatherAPI's field is `wind_degree`; the legacy alias remains supported.
  assert.equal(
    sanitizeWeather({ location: { name: 'X' }, current: { wind_deg: 90, condition: { code: 1000, text: 'Sunny' } } }).current.wind_deg,
    90,
  )
  assert.equal(data.current.is_day, 0)
  assert.equal(data.current.humidity, 72)
})

test('instrument formatters cover wind, UV bands and local clock', () => {
  assert.equal(formatWindWord(0), 'Calm')
  assert.equal(formatWindWord(8.3), 'Light breeze')
  assert.equal(formatWindWord(45), 'Strong breeze')
  assert.equal(formatWindWord(null), null)
  assert.equal(formatWindDirection(0), 'N')
  assert.equal(formatWindDirection(247, 'WSW'), 'WSW')
  assert.equal(formatWindDirection(90, null), 'E')
  assert.equal(formatWindDirection(null, null), null)
  assert.equal(formatClock('2026-12-17 02:31'), '02:31')
  assert.equal(formatClock(null), null)
  assert.equal(formatShortTime('2026-12-17 02:15'), '17 Dec, 02:15')
  assert.equal(formatShortTime('bad'), null)
  assert.equal(getUvBand(0).id, 'low')
  assert.equal(getUvBand(3).id, 'moderate')
  assert.equal(getUvBand(6).id, 'high')
  assert.equal(getUvBand(8).id, 'very-high')
  assert.equal(getUvBand(11).id, 'extreme')
  assert.equal(getUvBand(14).id, 'extreme')
  assert.equal(getUvBand(null), null)
})

test('sky scene maps WeatherAPI conditions to atmosphere families and periods', () => {
  const base = (code, text, is_day = 1) => ({ current: { is_day, condition: { code, text } } })

  assert.deepEqual(getSkyScene(base(1000, 'Sunny')), {
    key: 'clear-day',
    family: 'clear',
    period: 'day',
    rainCount: 0,
    snowCount: 0,
    cloudCount: 1,
    heavy: false,
  })
  assert.equal(getSkyScene(base(1000, 'Clear', 0)).key, 'clear-night')
  assert.equal(getSkyScene(base(1003, 'Partly cloudy')).family, 'partly')
  assert.equal(getSkyScene(base(1009, 'Overcast')).family, 'cloudy')
  assert.equal(getSkyScene(base(1006, 'Cloudy')).family, 'cloudy')
  assert.equal(getSkyScene(base(1183, 'Light rain')).family, 'rain')
  assert.equal(getSkyScene(base(1276, 'Thunder')).family, 'thunder')
  assert.equal(getSkyScene(base(1213, 'Patchy snow')).family, 'snow')
  assert.equal(getSkyScene(base(1135, 'Mist')).family, 'mist')
  assert.equal(getSkyScene(base(9999, 'Patchy rain nearby')).family, 'rain')
  assert.equal(getSkyScene(base(9999, 'Blizzard')).family, 'snow')
  assert.equal(getSkyScene({ current: { is_day: 1, condition: { code: null, text: null } } }), NEUTRAL_SCENE)
  assert.equal(getSkyScene({ current: { is_day: 1 } }), NEUTRAL_SCENE)
  assert.equal(getSkyScene(null), NEUTRAL_SCENE)
})

test('condition art maps scene families to illustration variants', () => {
  assert.equal(getConditionArt(getSkyScene({ current: { is_day: 1, condition: { code: 1000, text: 'Sunny' } } })), 'clear-day')
  assert.equal(getConditionArt(getSkyScene({ current: { is_day: 0, condition: { code: 1000, text: 'Clear' } } })), 'clear-night')
  assert.equal(getConditionArt(getSkyScene({ current: { is_day: 1, condition: { code: 1003, text: 'Partly cloudy' } } })), 'partly-day')
  assert.equal(getConditionArt(getSkyScene({ current: { is_day: 0, condition: { code: 1003, text: 'Partly cloudy' } } })), 'partly-night')
  assert.equal(getConditionArt(getSkyScene({ current: { is_day: 0, condition: { code: 1276, text: 'Thunder' } } })), 'thunder')
  assert.equal(getConditionArt(NEUTRAL_SCENE), 'cloudy')
})
