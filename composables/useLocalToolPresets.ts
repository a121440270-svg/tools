// Per-tool local configuration storage.
// Only configuration is persisted (never file contents or user text payloads),
// so the site's local-first / no-upload promise stays intact.
import { ref } from 'vue'

export type SavedPreset<T extends Record<string, unknown> = Record<string, unknown>> = {
  savedAt: number
  config: T
}

function storageKey(tool: string) {
  return `onlitool-preset-${tool}`
}

/** Call inside setup(). Presets live only in this browser. */
export function useLocalToolPresets<T extends Record<string, unknown> = Record<string, unknown>>(tool: string) {
  const preset = ref<SavedPreset<T> | null>(null)

  function load(): SavedPreset<T> | null {
    if (import.meta.server) return null
    try {
      const raw = localStorage.getItem(storageKey(tool))
      if (!raw) {
        preset.value = null
        return null
      }
      const parsed = JSON.parse(raw)
      if (!parsed || typeof parsed !== 'object' || typeof parsed.savedAt !== 'number' || !parsed.config || typeof parsed.config !== 'object') {
        localStorage.removeItem(storageKey(tool))
        preset.value = null
        return null
      }
      preset.value = parsed as SavedPreset<T>
      return preset.value
    } catch {
      preset.value = null
      return null
    }
  }

  function save(config: T): SavedPreset<T> {
    const entry: SavedPreset<T> = { savedAt: Date.now(), config }
    preset.value = entry
    if (!import.meta.server) {
      try {
        localStorage.setItem(storageKey(tool), JSON.stringify(entry))
      } catch {
        // storage may be unavailable (private mode / quota) — in-memory still works
      }
    }
    return entry
  }

  function clear() {
    preset.value = null
    if (!import.meta.server) {
      try { localStorage.removeItem(storageKey(tool)) } catch { /* ignore */ }
    }
  }

  load()

  return {
    preset,
    load,
    save,
    clear,
    hasPreset: () => preset.value !== null,
  }
}

export function formatSavedAt(savedAt: number) {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(savedAt)
  } catch {
    return new Date(savedAt).toLocaleDateString()
  }
}
