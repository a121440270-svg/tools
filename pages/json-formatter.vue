<template>
  <div class="mx-auto max-w-full px-4 py-8 sm:px-6 lg:px-8">
    <div class="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p class="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">{{ $t('jsonFormatter.category') }}</p>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">{{ $t('jsonFormatter.title') }}</h1>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button class="btn-primary" @click="oneClickFormatCopy">{{ $t('jsonFormatter.oneClickFormatCopy') || 'One-click format & copy' }}</button>
      </div>
    </div>

    <div class="mb-3 flex flex-wrap items-center gap-2">
      <div class="inline-flex overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
        <button
          type="button"
          class="seg-btn"
          :class="{ 'is-active': formatMode === 'pretty' }"
          @click="setFormatMode('pretty')"
        >{{ $t('jsonFormatter.pretty') || 'Pretty' }}</button>
        <button
          type="button"
          class="seg-btn border-l border-slate-200 dark:border-slate-700"
          :class="{ 'is-active': formatMode === 'minify' }"
          @click="setFormatMode('minify')"
        >{{ $t('jsonFormatter.minifyLabel') || 'Minify' }}</button>
      </div>

      <button class="btn-secondary-sm" @click="pasteJson">{{ $t('jsonFormatter.paste') }}</button>
      <button class="btn-secondary-sm" @click="copyJson">{{ $t('jsonFormatter.copy') }}</button>
      <button class="btn-secondary-sm" @click="clearJson">{{ $t('jsonFormatter.clear') }}</button>
      <button class="btn-secondary-sm" @click="downloadJson">{{ $t('jsonFormatter.download') }}</button>

      <div class="ml-auto flex flex-wrap items-center gap-2">
        <button class="btn-secondary-sm" @click="saveFormatPreset">{{ $t('jsonFormatter.savePreset') || 'Save config' }}</button>
        <button class="btn-secondary-sm" :disabled="!hasPreset()" @click="restoreFormatPreset">{{ $t('jsonFormatter.restorePreset') || 'Restore config' }}</button>
        <button class="btn-secondary-sm" @click="copyShareLink">{{ $t('jsonFormatter.shareLink') || 'Share link' }}</button>
      </div>
    </div>

    <div class="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
      <label class="flex items-center gap-1.5">
        <span>{{ $t('jsonFormatter.indent') || 'Indent' }}</span>
        <select v-model.number="formatPrefs.indent" class="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs dark:border-slate-600 dark:bg-slate-900">
          <option :value="2">2</option>
          <option :value="4">4</option>
          <option :value="8">8</option>
        </select>
      </label>
      <label class="flex items-center gap-1.5">
        <input v-model="formatPrefs.sortKeys" type="checkbox" class="rounded border-slate-300" />
        <span>{{ $t('jsonFormatter.sortKeys') || 'Sort keys' }}</span>
      </label>
      <label class="flex items-center gap-1.5">
        <input v-model="formatPrefs.escapeUnicode" type="checkbox" class="rounded border-slate-300" />
        <span>{{ $t('jsonFormatter.escapeUnicode') || 'Escape unicode' }}</span>
      </label>
      <span v-if="presetSavedAt" class="text-slate-400 dark:text-slate-500">{{ $t('jsonFormatter.presetSaved') || 'Config saved' }}</span>
    </div>

    <div class="grid gap-4">
      <div class="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div class="mb-2 flex items-center justify-between px-1">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium text-slate-700 dark:text-slate-200">{{ $t('jsonFormatter.input') }}</label>
            <button
              type="button"
              class="tree-toggle"
              :class="{ 'is-active': showTree }"
              :title="$t('jsonFormatter.toggleTree')"
              :aria-label="$t('jsonFormatter.toggleTree')"
              :aria-pressed="showTree"
              @click="toggleTree"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <rect x="1.8" y="2.2" width="4.2" height="4.2" rx="1" />
                <rect x="10" y="2.2" width="4.2" height="4.2" rx="1" />
                <rect x="10" y="9.6" width="4.2" height="4.2" rx="1" />
                <path d="M3.9 6.4v4.4a2 2 0 0 0 2 2h4.1" />
              </svg>
            </button>
            <span class="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">{{ $t('jsonFormatter.localOnly') }}</span>
          </div>
          <div v-if="errorMessage" class="min-w-0 flex-1 px-3 text-center text-sm text-red-600 dark:text-red-300">
            {{ errorMessage }}
          </div>
          <div class="flex items-center gap-2">
            <button class="text-xs text-blue-600 hover:text-blue-500 dark:text-blue-400" @click="loadSample">{{ $t('jsonFormatter.loadSample') }}</button>
          </div>
        </div>
        <div class="editor-fullscreen overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-700">
          <div class="flex h-full flex-col-reverse md:flex-row">
            <JsonTreeView v-if="showTree" ref="treeRef" :text="jsonText" @hide="showTree = false" />
            <div class="min-w-0 flex-1">
              <div class="share-note-editor"><CodeMirrorEditor v-model="jsonText" language="json" :theme="editorTheme" :line-wrapping="true" :aria-label="$t('jsonFormatter.input')" /></div>
            </div>
          </div>
        </div>
        <div v-if="isJsonValid" class="mt-2 flex flex-wrap items-center justify-end gap-2 px-1">
          <span class="text-xs text-emerald-600 dark:text-emerald-400">{{ $t('jsonFormatter.validJson') || 'Valid JSON' }}</span>
          <button class="btn-secondary-sm" type="button" @click="sendToRemoteNote">{{ $t('jsonFormatter.sendToNote') || 'Send to temp note' }}</button>
        </div>
      </div>
    </div>

    <section class="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div class="mb-5">
        <p class="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">FAQ</p>
        <h2 class="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{{ $t('jsonFormatter.faqTitle') }}</h2>
      </div>

      <div class="space-y-4">
        <div v-for="item in faqItems" :key="item.q" class="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">{{ item.q }}</h3>
          <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{{ item.a }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

const { t, tm, rt } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { trackSuccess, trackOneClick, trackHandoff, trackShare, trackConfigSave, trackConfigReuse } = useToolAnalytics('json-formatter')
const { load, save, hasPreset } = useLocalToolPresets('json-formatter')

const storageKey = 'opsdrop-json-formatter-draft'
const treeStorageKey = 'opsdrop-json-formatter-tree-visible'
const jsonText = ref('')
const showTree = ref(false)
const treeRef = ref(null)
const errorMessage = ref('')
const editorTheme = ref('light')
const formatMode = ref('pretty')
const presetSavedAt = ref(0)
let themeObserver

const formatPrefs = reactive({
  indent: 2,
  sortKeys: false,
  escapeUnicode: false
})

const toggleTree = () => {
  if (showTree.value) treeRef.value?.closeWithAnimation()
  else showTree.value = true
}

const isJsonValid = computed(() => {
  if (!jsonText.value.trim()) return false
  try {
    JSON.parse(jsonText.value)
    return true
  } catch {
    return false
  }
})

function getErrorLine(message, text) {
  const posMatch = String(message || '').match(/position\s+(\d+)/i)
  if (!posMatch) return null
  const pos = Number(posMatch[1])
  if (!Number.isFinite(pos) || pos < 0) return null
  const slice = text.slice(0, pos)
  return slice.split(/\r\n|\r|\n/).length
}

function validateJson(text) {
  if (!text.trim()) {
    errorMessage.value = ''
    return
  }
  try {
    JSON.parse(text)
    errorMessage.value = ''
  } catch (err) {
    const line = getErrorLine(err?.message, text)
    if (line) {
      errorMessage.value = t('jsonFormatter.lineError', { line, message: err.message }) || `Line ${line}: ${err.message}`
    } else {
      errorMessage.value = t('jsonFormatter.invalidJson', { message: err.message })
    }
  }
}

function sortKeysDeep(value) {
  if (Array.isArray(value)) return value.map(sortKeysDeep)
  if (value && typeof value === 'object') {
    return Object.keys(value).sort().reduce((acc, key) => {
      acc[key] = sortKeysDeep(value[key])
      return acc
    }, {})
  }
  return value
}

function escapeUnicodeString(text) {
  return text.replace(/[\u007f-\uffff]/g, (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`)
}

function stringifyJson(parsed, pretty) {
  const source = formatPrefs.sortKeys ? sortKeysDeep(parsed) : parsed
  const space = pretty ? Number(formatPrefs.indent) || 2 : 0
  let result = JSON.stringify(source, null, space)
  if (formatPrefs.escapeUnicode) result = escapeUnicodeString(result)
  return result
}

onMounted(() => {
  const savedText = localStorage.getItem(storageKey)
  if (savedText !== null) jsonText.value = savedText
  showTree.value = localStorage.getItem(treeStorageKey) === '1'

  const loaded = load()
  if (loaded?.config) {
    if ([2, 4, 8].includes(Number(loaded.config.indent))) formatPrefs.indent = Number(loaded.config.indent)
    formatPrefs.sortKeys = Boolean(loaded.config.sortKeys)
    formatPrefs.escapeUnicode = Boolean(loaded.config.escapeUnicode)
  }

  // Apply share config (config only, no JSON content)
  const q = route.query
  if (q.from === 'share') {
    const indent = Number(q.indent)
    if ([2, 4, 8].includes(indent)) formatPrefs.indent = indent
    if (q.sortKeys === '1' || q.sortKeys === '0') formatPrefs.sortKeys = q.sortKeys === '1'
    if (q.escapeUnicode === '1' || q.escapeUnicode === '0') formatPrefs.escapeUnicode = q.escapeUnicode === '1'
    if (q.mode === 'minify' || q.mode === 'pretty') formatMode.value = q.mode
  }

  validateJson(jsonText.value)

  const syncEditorTheme = () => {
    editorTheme.value = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  }

  syncEditorTheme()
  themeObserver = new MutationObserver(syncEditorTheme)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
})

watch(jsonText, (value) => {
  if (typeof window === 'undefined') return
  if (value) {
    localStorage.setItem(storageKey, value)
  } else {
    localStorage.removeItem(storageKey)
  }
  validateJson(value)
})

watch(showTree, (value) => {
  if (typeof window === 'undefined') return
  localStorage.setItem(treeStorageKey, value ? '1' : '0')
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
})

const applyFormat = () => {
  errorMessage.value = ''
  try {
    const parsed = JSON.parse(jsonText.value)
    const pretty = formatMode.value === 'pretty'
    jsonText.value = stringifyJson(parsed, pretty)
    ElMessage.success(pretty ? t('jsonFormatter.messages.formatted') : t('jsonFormatter.messages.minified'))
    trackSuccess({ action: pretty ? 'format' : 'minify', input_chars: jsonText.value.length })
  } catch (err) {
    const line = getErrorLine(err?.message, jsonText.value)
    errorMessage.value = line
      ? (t('jsonFormatter.lineError', { line, message: err.message }) || `Line ${line}: ${err.message}`)
      : t('jsonFormatter.invalidJson', { message: err.message })
  }
}

const oneClickFormatCopy = async () => {
  errorMessage.value = ''
  try {
    let text = jsonText.value
    if (!text.trim()) {
      try {
        text = await navigator.clipboard.readText()
        jsonText.value = text
      } catch {
        ElMessage.error(t('jsonFormatter.messages.pasteUnavailable'))
        return
      }
    }
    const parsed = JSON.parse(text)
    jsonText.value = stringifyJson(parsed, true)
    await navigator.clipboard.writeText(jsonText.value)
    ElMessage.success(t('jsonFormatter.messages.copied') || 'Formatted and copied')
    trackOneClick({ action: 'format_copy' })
  } catch (err) {
    const line = getErrorLine(err?.message, jsonText.value)
    errorMessage.value = line
      ? (t('jsonFormatter.lineError', { line, message: err.message }) || `Line ${line}: ${err.message}`)
      : t('jsonFormatter.invalidJson', { message: err.message })
  }
}

const setFormatMode = (mode) => {
  formatMode.value = mode
  if (jsonText.value.trim()) applyFormat()
}

const copyJson = async () => {
  if (!jsonText.value.trim()) {
    ElMessage.warning(t('jsonFormatter.messages.nothingToCopy'))
    return
  }

  try {
    await navigator.clipboard.writeText(jsonText.value)
    ElMessage.success(t('jsonFormatter.messages.copied'))
    trackSuccess({ action: 'copy', output_chars: jsonText.value.length })
  } catch {
    ElMessage.error(t('jsonFormatter.messages.copyFailed'))
  }
}

const pasteJson = async () => {
  try {
    const text = await navigator.clipboard.readText()
    jsonText.value = text
    ElMessage.success(t('jsonFormatter.messages.pasted'))
  } catch {
    ElMessage.error(t('jsonFormatter.messages.pasteUnavailable'))
  }
}

const clearJson = () => {
  jsonText.value = ''
  errorMessage.value = ''
}

const loadSample = () => {
  jsonText.value = `{
  "company": "OnliTool",
  "employees": [
    { "name": "Alice", "role": "Frontend" },
    { "name": "Bob", "role": "Designer" }
  ],
  "active": true,
  "meta": {
    "version": 1,
    "created_at": "2026-08-30"
  }
}`
  errorMessage.value = ''
}

const downloadJson = () => {
  if (!jsonText.value.trim()) {
    ElMessage.warning(t('jsonFormatter.messages.nothingToDownload'))
    return
  }

  try {
    JSON.parse(jsonText.value)
    const blob = new Blob([jsonText.value], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const now = new Date()
    const pad = value => String(value).padStart(2, '0')
    const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`
    a.download = `formatted-${timestamp}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    ElMessage.success(t('jsonFormatter.messages.downloaded'))
  } catch (err) {
    errorMessage.value = t('jsonFormatter.invalidJson', { message: err.message })
  }
}

const sendToRemoteNote = async () => {
  trackHandoff({ from: 'json-formatter' })
  await navigateTo({ path: localePath('/send-script-to-remote-user'), query: { from: 'json-formatter' } })
}

const saveFormatPreset = () => {
  save({
    indent: Number(formatPrefs.indent) || 2,
    sortKeys: Boolean(formatPrefs.sortKeys),
    escapeUnicode: Boolean(formatPrefs.escapeUnicode)
  })
  presetSavedAt.value = Date.now()
  trackConfigSave({ indent: formatPrefs.indent, sortKeys: formatPrefs.sortKeys, escapeUnicode: formatPrefs.escapeUnicode })
  ElMessage.success(t('jsonFormatter.messages.presetSaved') || 'Config saved')
}

const restoreFormatPreset = () => {
  const loaded = load()
  if (!loaded?.config) {
    ElMessage.warning(t('jsonFormatter.messages.noPreset') || 'No saved config')
    return
  }
  const cfg = loaded.config
  if ([2, 4, 8].includes(Number(cfg.indent))) formatPrefs.indent = Number(cfg.indent)
  formatPrefs.sortKeys = Boolean(cfg.sortKeys)
  formatPrefs.escapeUnicode = Boolean(cfg.escapeUnicode)
  trackConfigReuse({ indent: formatPrefs.indent, sortKeys: formatPrefs.sortKeys, escapeUnicode: formatPrefs.escapeUnicode })
  ElMessage.success(t('jsonFormatter.messages.presetRestored') || 'Config restored')
}

const copyShareLink = async () => {
  try {
    const url = new URL(window.location.href)
    url.search = ''
    url.searchParams.set('from', 'share')
    url.searchParams.set('indent', String(formatPrefs.indent))
    url.searchParams.set('sortKeys', formatPrefs.sortKeys ? '1' : '0')
    url.searchParams.set('escapeUnicode', formatPrefs.escapeUnicode ? '1' : '0')
    url.searchParams.set('mode', formatMode.value)
    await navigator.clipboard.writeText(url.toString())
    trackShare({ channel: 'link', has_config: true })
    ElMessage.success(t('jsonFormatter.messages.shareCopied') || 'Share link copied')
  } catch {
    ElMessage.error(t('jsonFormatter.messages.copyFailed'))
  }
}

const faqItems = computed(() => tm('jsonFormatter.faq').map(item => ({
  q: rt(item.q),
  a: rt(item.a)
})))

useToolSeo({
  title: () => t('jsonFormatter.seoTitle'),
  description: () => t('jsonFormatter.seoDescription'),
  keywords: () => t('jsonFormatter.seoKeywords'),
  applicationCategory: 'DeveloperApplication',
  featureList: () => [t('jsonFormatter.format'), t('jsonFormatter.minify'), t('jsonFormatter.download'), t('jsonFormatter.copy')],
  faqItems,
  audience: () => t('jsonFormatter.audience'),
  schemaProperties: () => ({ category: t('menu.desc') })
})
</script>

<style scoped>
.btn-primary,
.btn-secondary {
  @apply inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition;
}

.btn-primary {
  @apply bg-blue-600 text-white shadow-sm hover:bg-blue-500;
}

.btn-secondary {
  @apply border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700;
}

.btn-secondary-sm {
  @apply inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700;
}

.seg-btn {
  @apply px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700;
}

.seg-btn.is-active {
  @apply bg-blue-600 text-white hover:bg-blue-500 dark:bg-blue-500 dark:text-white;
}

.tree-toggle {
  @apply inline-grid h-6 w-6 place-items-center rounded-md border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-blue-500/60 dark:hover:bg-blue-500/10 dark:hover:text-blue-300;
}

.tree-toggle svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.tree-toggle.is-active {
  @apply border-blue-500/60 bg-blue-50 text-blue-600 dark:border-blue-400/60 dark:bg-blue-500/15 dark:text-blue-300;
}
</style>
