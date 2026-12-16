import {
  CloudLightning,
  Flame,
  Wind,
  CloudRain,
  Sun,
  Snowflake,
  Shirt,
  CloudSun,
  CloudOff,
} from 'lucide-react'

const STATUS_ICONS = {
  'cloud-lightning': CloudLightning,
  flame: Flame,
  wind: Wind,
  'cloud-rain': CloudRain,
  sun: Sun,
  snowflake: Snowflake,
  shirt: Shirt,
  'cloud-sun': CloudSun,
  'cloud-off': CloudOff,
}

/** Renders the lucide icon named by a weather status entry. */
export default function StatusIcon({ name, className = '', strokeWidth = 1.75, ...rest }) {
  const Icon = STATUS_ICONS[name] || CloudOff
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" focusable="false" {...rest} />
}
