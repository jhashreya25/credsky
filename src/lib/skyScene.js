/**
 * Atmospheric scene derivation for the cinematic SkyCred backdrop.
 * Maps WeatherAPI condition codes + day/night flag to a scene family and period.
 */

export const SCENE_FAMILIES = ['clear', 'partly', 'cloudy', 'rain', 'snow', 'mist', 'thunder']

const THUNDER_CODES = new Set([1087, 1273, 1276, 1279, 1282])
const SNOW_CODES = new Set([
  1066, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1255, 1258, 1261, 1264,
])
const RAIN_CODES = new Set([
  1063, 1069, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1204, 1207, 1240,
  1243, 1246, 1249, 1252,
])
const MIST_CODES = new Set([1012, 1030, 1135, 1147])

/** Calm scene used before the first live reading arrives (and while retrying). */
export const NEUTRAL_SCENE = Object.freeze({
  key: 'neutral',
  family: 'neutral',
  period: 'night',
  rainCount: 0,
  snowCount: 0,
  cloudCount: 1,
  heavy: false,
})

function classifyFamily(code, text) {
  if (code !== null && THUNDER_CODES.has(code)) return 'thunder'
  if (code !== null && SNOW_CODES.has(code)) return 'snow'
  if (code !== null && RAIN_CODES.has(code)) return 'rain'
  if (code !== null && MIST_CODES.has(code)) return 'mist'

  if (/thunder|storm/.test(text)) return 'thunder'
  if (/snow|blizzard|ice pellets/.test(text)) return 'snow'
  if (/sleet|rain|drizzle|shower/.test(text)) return 'rain'
  if (/mist|fog|haze/.test(text)) return 'mist'
  if (/overcast/.test(text)) return 'cloudy'
  if (/partly/.test(text)) return 'partly'
  if (/cloud/.test(text)) return 'cloudy'

  if (code === 1009 || code === 1006) return 'cloudy'
  if (code === 1003) return 'partly'
  if (code === 1000) return 'clear'
  return 'clear'
}

/**
 * @param {object | null | undefined} weather sanitized API payload
 * @returns {{key: string, family: string, period: 'day' | 'night', rainCount: number, snowCount: number, cloudCount: number, heavy: boolean}}
 */
export function getSkyScene(weather) {
  const current = weather?.current
  if (!current) return NEUTRAL_SCENE

  const code = typeof current.condition?.code === 'number' ? current.condition.code : null
  const text = typeof current.condition?.text === 'string' ? current.condition.text.trim().toLowerCase() : ''
  // Without a condition there is no honest sky to depict — stay neutral.
  if (code === null && !text) return NEUTRAL_SCENE
  const family = classifyFamily(code, text)
  const period = current.is_day === 0 ? 'night' : 'day'

  const isNight = period === 'night'
  const base = {
    family,
    period,
    key: `${family}-${period}`,
    rainCount: 0,
    snowCount: 0,
    cloudCount: 1,
    heavy: false,
  }

  switch (family) {
    case 'thunder':
      return { ...base, rainCount: 68, cloudCount: 8, heavy: true }
    case 'rain':
      return { ...base, rainCount: 46, cloudCount: 7 }
    case 'snow':
      return { ...base, snowCount: isNight ? 34 : 44, cloudCount: 6 }
    case 'mist':
      return { ...base, cloudCount: 3 }
    case 'cloudy':
      return { ...base, cloudCount: 7 }
    case 'partly':
      return { ...base, cloudCount: 4 }
    default:
      return { ...base, cloudCount: 1 }
  }
}

/** Maps a scene to the foreground condition illustration variant. */
export function getConditionArt(scene) {
  if (!scene || scene.family === 'neutral') return 'cloudy'
  switch (scene.family) {
    case 'clear':
      return scene.period === 'night' ? 'clear-night' : 'clear-day'
    case 'partly':
      return scene.period === 'night' ? 'partly-night' : 'partly-day'
    case 'thunder':
      return 'thunder'
    case 'rain':
      return 'rain'
    case 'snow':
      return 'snow'
    case 'mist':
      return 'mist'
    default:
      return 'cloudy'
  }
}
