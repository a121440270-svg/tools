// Lightweight GA4 event helper for real tool usage.
// The GA4 script is only injected after analytics consent (see
// plugins/google-analytics.client.ts), so `window.gtag` is absent for visitors
// who declined — every call is a no-op in that case.
type ToolEventParams = {
  tool?: string
  action?: string
  input_size?: number
  output_size?: number
  reduction_percent?: number
  duration_ms?: number
  anonymous_id?: string
  [key: string]: string | number | boolean | undefined
}

type ToolEventName =
  | 'tool_start'
  | 'tool_success'
  | 'tool_error'
  | 'config_save'
  | 'config_reuse'
  | 'one_click_action'
  | 'handoff_click'
  | 'share_result'
  | 'landing_cta_click'

type GaWindow = Window & {
  gtag?: (command: string, name: string, params?: Record<string, unknown>) => void
}

const ANON_ID_KEY = 'onlitool-anonymous-id'

function getAnonymousId(): string | undefined {
  if (import.meta.server) return undefined
  try {
    let id = localStorage.getItem(ANON_ID_KEY)
    if (!id) {
      id = `anon_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(ANON_ID_KEY, id)
    }
    return id
  } catch {
    return undefined
  }
}

function send(name: ToolEventName, params: ToolEventParams) {
  if (import.meta.server) return
  const w = window as GaWindow
  if (typeof w.gtag !== 'function') return
  const anonymousId = getAnonymousId()
  w.gtag('event', name, anonymousId ? { ...params, anonymous_id: anonymousId } : params)
}

/** Call inside setup(). `tool` defaults to the current route path. */
export function useToolAnalytics(defaultTool?: string) {
  let routePath = ''
  try {
    routePath = String(useRoute()?.path || '')
  } catch {
    // Called outside a setup context — callers should pass `defaultTool`.
  }
  const tool = () => defaultTool || routePath.replace(/^\/+|\/+$/g, '') || 'unknown'
  const withTool = (extra: ToolEventParams) => ({ tool: tool(), ...extra })

  return {
    trackStart: (extra: ToolEventParams = {}) => send('tool_start', withTool(extra)),
    trackSuccess: (extra: ToolEventParams = {}) => send('tool_success', withTool(extra)),
    trackError: (extra: ToolEventParams = {}) => send('tool_error', withTool(extra)),
    trackConfigSave: (extra: ToolEventParams = {}) => send('config_save', withTool(extra)),
    trackConfigReuse: (extra: ToolEventParams = {}) => send('config_reuse', withTool(extra)),
    trackOneClick: (extra: ToolEventParams = {}) => send('one_click_action', withTool(extra)),
    trackHandoff: (extra: ToolEventParams = {}) => send('handoff_click', withTool(extra)),
    trackShare: (extra: ToolEventParams = {}) => send('share_result', withTool(extra)),
    trackLandingCta: (extra: ToolEventParams = {}) => send('landing_cta_click', withTool(extra)),
  }
}
