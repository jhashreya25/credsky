/**
 * Minimal product analytics wrapper.
 * - Sends events to Google Analytics 4 when VITE_GA_MEASUREMENT_ID is configured.
 * - Also pushes to window.dataLayer for tag managers.
 * - Never includes API credentials or personal information.
 */

function deviceCategory() {
  if (typeof window === 'undefined') return 'unknown'
  const width = window.innerWidth
  if (width < 640) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

/** Load GA4 once if a measurement ID is provided at build time. */
export function initAnalytics() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const id = import.meta.env.VITE_GA_MEASUREMENT_ID
  if (!id) return

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag.js expects the Arguments object.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', id, { anonymize_ip: true })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

export function track(event, properties = {}) {
  if (typeof window === 'undefined') return
  const payload = {
    ...properties,
    device_category: deviceCategory(),
    event_timestamp: new Date().toISOString(),
  }

  try {
    window.dataLayer = window.dataLayer || []
    if (typeof window.gtag === 'function') {
      window.gtag('event', event, payload)
    } else {
      window.dataLayer.push({ event, ...payload })
    }
  } catch {
    /* analytics must never break the app */
  }

  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.debug('[analytics]', event, payload)
  }
}
