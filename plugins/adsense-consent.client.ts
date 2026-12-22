// Keeps Google Consent Mode v2 in sync with the visitor's choices in
// components/PrivacyConsent.vue. The default (denied) is set inline in app.vue
// before the AdSense script loads, so no ad or analytics cookie is used for
// personalisation until the visitor opts in.
const CONSENT_KEY = 'cookie_consent'

type Consent = {
  analytics?: boolean
  ads?: boolean
}

function readConsent(): Consent {
  try {
    const raw = localStorage.getItem(CONSENT_KEY)
    return raw ? (JSON.parse(raw) as Consent) : {}
  } catch {
    return {}
  }
}

function consentState() {
  const consent = readConsent()
  const ads = consent.ads === true
  return {
    ad_storage: ads ? 'granted' : 'denied',
    ad_user_data: ads ? 'granted' : 'denied',
    ad_personalization: ads ? 'granted' : 'denied',
    analytics_storage: consent.analytics === true ? 'granted' : 'denied'
  }
}

function syncConsent() {
  const w = window as unknown as {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
  w.dataLayer = w.dataLayer || []
  if (typeof w.gtag !== 'function') {
    const gtag = function () {
      w.dataLayer!.push(arguments)
    }
    w.gtag = gtag as unknown as (...args: unknown[]) => void
  }
  w.gtag('consent', 'update', consentState())
}

export default defineNuxtPlugin(() => {
  if (import.meta.server) return

  syncConsent()
  window.addEventListener('consent-updated', syncConsent)
})
