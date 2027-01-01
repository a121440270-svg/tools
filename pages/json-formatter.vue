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
        <div class="json-tabs">
          <div class="json-tabs__bar">
            <div class="json-tabs__meta">
              <span class="json-tabs__eyebrow">{{ $t('jsonFormatter.input') }}</span>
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
              <span class="json-tabs__badge">{{ $t('jsonFormatter.localOnly') }}</span>
            </div>

            <div class="json-tabs__strip" role="tablist" :aria-label="$t('jsonFormatter.addTag') || 'Tags'">
              <div
                v-for="tag in tags"
                :key="tag.id"
                class="tag-chip"
                :class="{ 'is-active': tag.id === activeTagId, 'is-editing': editingTagId === tag.id }"
                :style="{ '--tag-dot': tagColor(tag) }"
                role="tab"
                :aria-selected="tag.id === activeTagId"
                :title="$t('jsonFormatter.tagRenameHint') || 'Double-click to rename'"
                @click="selectTag(tag.id)"
                @dblclick="startRenameTag(tag)"
              >
                <input
                  v-if="editingTagId === tag.id"
                  ref="tagNameInputRef"
                  v-model="editingTagName"
                  class="tag-name-input"
                  type="text"
                  maxlength="40"
                  :aria-label="$t('jsonFormatter.renameTag') || 'Rename tag'"
                  @click.stop
                  @keyup.enter="commitRenameTag"
                  @keyup.esc.stop="cancelRenameTag"
                  @blur="commitRenameTag"
                />
                <template v-else>
                  <span class="tag-dot" aria-hidden="true"></span>
                  <span class="tag-name">{{ tag.name }}</span>
                  <button
                    v-if="tags.length > 1"
                    type="button"
                    class="tag-remove"
                    :title="$t('jsonFormatter.deleteTag') || 'Delete tag'"
                    :aria-label="$t('jsonFormatter.deleteTag') || 'Delete tag'"
                    @click.stop="removeTag(tag.id)"
                  >×</button>
                </template>
              </div>
              <button
                type="button"
                class="tag-add"
                :title="$t('jsonFormatter.addTag') || 'Add tag'"
                :aria-label="$t('jsonFormatter.addTag') || 'Add tag'"
                @click="addTag"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" /></svg>
              </button>
            </div>

            <div class="json-tabs__actions">
              <button class="json-tabs__sample" @click="loadSample">{{ $t('jsonFormatter.loadSample') }}</button>
            </div>
          </div>
          <div v-if="errorMessage" class="json-tabs__error" role="alert">{{ errorMessage }}</div>
        </div>
        <div class="rounded-b-xl border border-t-0 border-slate-200 bg-slate-950 dark:border-slate-700">
          <div class="flex flex-col-reverse md:flex-row">
            <JsonTreeView v-if="showTree" ref="treeRef" :text="jsonText" @hide="showTree = false" />
            <div class="flex min-w-0 flex-1 flex-col">
              <div class="share-note-editor json-auto-editor"><CodeMirrorEditor v-model="jsonText" language="json" :theme="editorTheme" :line-wrapping="true" :auto-height="true" :aria-label="$t('jsonFormatter.input')" /></div>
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
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const { t, tm, rt } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { trackSuccess, trackOneClick, trackHandoff, trackShare, trackConfigSave, trackConfigReuse } = useToolAnalytics('json-formatter')
const { load, save, hasPreset } = useLocalToolPresets('json-formatter')

const storageKey = 'opsdrop-json-formatter-draft'
const treeStorageKey = 'opsdrop-json-formatter-tree-visible'
const tagsStorageKey = 'opsdrop-json-formatter-tags'
const activeTagStorageKey = 'opsdrop-json-formatter-active-tag'
const MAX_TAGS = 30
const jsonText = ref('')
const tags = ref([])
const activeTagId = ref('')
const editingTagId = ref('')
const editingTagName = ref('')
const tagNameInputRef = ref(null)
const showTree = ref(false)
const treeRef = ref(null)
const errorMessage = ref('')
const editorTheme = ref('light')
const formatMode = ref('pretty')
const presetSavedAt = ref(0)
let themeObserver
let persistTimer
let storageFullWarned = false

const activeTag = computed(() => tags.value.find(item => item.id === activeTagId.value) || tags.value[0] || null)

const formatPrefs = reactive({
  indent: 2,
  sortKeys: false,
  escapeUnicode: false
})

const TAG_PALETTE = ['#229073', '#e8633a', '#d99a2b', '#2fa3a0', '#e0526e', '#8b7be8', '#8fb53a', '#4f9fd8']

function tagColor(tag) {
  const key = tag?.id || tag?.name || ''
  let hash = 0
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  return TAG_PALETTE[hash % TAG_PALETTE.length]
}

function makeTagId() {
  return `tag-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function defaultTagName() {
  return t('jsonFormatter.defaultTagName') || 'Default'
}

function persistTags(immediate = false) {
  if (typeof window === 'undefined') return
  clearTimeout(persistTimer)
  const write = () => {
    try {
      localStorage.setItem(tagsStorageKey, JSON.stringify(tags.value.map(item => ({
        id: item.id,
        name: item.name,
        text: item.text
      }))))
      if (activeTagId.value) localStorage.setItem(activeTagStorageKey, activeTagId.value)
      else localStorage.removeItem(activeTagStorageKey)
      storageFullWarned = false
    } catch {
      if (!storageFullWarned) {
        storageFullWarned = true
        ElMessage.warning(t('jsonFormatter.tagStorageFull') || 'Local storage is full, unable to cache tag data')
      }
    }
  }
  if (immediate) write()
  else persistTimer = setTimeout(write, 250)
}

function syncActiveTagText() {
  if (activeTag.value) activeTag.value.text = jsonText.value
}

function initTags() {
  const legacyText = localStorage.getItem(storageKey)
  let parsed = null
  try {
    const raw = localStorage.getItem(tagsStorageKey)
    if (raw) parsed = JSON.parse(raw)
  } catch {
    parsed = null
  }

  const valid = Array.isArray(parsed)
    ? parsed
        .filter(item => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.name === 'string')
        .slice(0, MAX_TAGS)
        .map(item => ({
          id: item.id,
          name: item.name.trim().slice(0, 40) || defaultTagName(),
          text: typeof item.text === 'string' ? item.text : ''
        }))
    : []

  const seen = new Set()
  const unique = valid.filter(item => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })

  if (!unique.length) {
    unique.push({ id: makeTagId(), name: defaultTagName(), text: legacyText || '' })
  }

  tags.value = unique
  const savedActive = localStorage.getItem(activeTagStorageKey)
  const match = unique.find(item => item.id === savedActive)
  activeTagId.value = match ? match.id : unique[0].id
  // Draft is written synchronously on every edit; recover it if the debounced tag cache lagged behind.
  if (activeTag.value && legacyText !== null && legacyText !== activeTag.value.text) {
    activeTag.value.text = legacyText
  }
  jsonText.value = activeTag.value?.text ?? ''
  persistTags(true)
}

function selectTag(id) {
  if (id === activeTagId.value || editingTagId.value === id) return
  syncActiveTagText()
  const target = tags.value.find(item => item.id === id)
  if (!target) return
  activeTagId.value = id
  jsonText.value = target.text
  errorMessage.value = ''
  persistTags(true)
}

function addTag() {
  if (tags.value.length >= MAX_TAGS) {
    ElMessage.warning(t('jsonFormatter.tagLimit', { max: MAX_TAGS }) || `Up to ${MAX_TAGS} tags supported`)
    return
  }
  syncActiveTagText()
  const taken = new Set(tags.value.map(item => item.name))
  let index = tags.value.length + 1
  const nameFor = (n) => t('jsonFormatter.newTagName', { n }) || `Tag ${n}`
  while (taken.has(nameFor(index))) index += 1
  const tag = { id: makeTagId(), name: nameFor(index), text: '' }
  tags.value.push(tag)
  activeTagId.value = tag.id
  jsonText.value = ''
  errorMessage.value = ''
  persistTags(true)
}

function startRenameTag(tag) {
  editingTagId.value = tag.id
  editingTagName.value = tag.name
  nextTick(() => {
    tagNameInputRef.value?.focus()
    tagNameInputRef.value?.select()
  })
}

function commitRenameTag() {
  const id = editingTagId.value
  if (!id) return
  const tag = tags.value.find(item => item.id === id)
  const name = editingTagName.value.trim().slice(0, 40)
  if (tag && name) tag.name = name
  editingTagId.value = ''
  persistTags(true)
}

function cancelRenameTag() {
  const tag = tags.value.find(item => item.id === editingTagId.value)
  if (tag) editingTagName.value = tag.name
  editingTagId.value = ''
}

async function removeTag(id) {
  if (tags.value.length <= 1) {
    ElMessage.warning(t('jsonFormatter.lastTag') || 'Keep at least one tag')
    return
  }
  const index = tags.value.findIndex(item => item.id === id)
  if (index < 0) return
  syncActiveTagText()
  const target = tags.value[index]
  if (target.text && target.text.trim()) {
    try {
      await ElMessageBox.confirm(
        t('jsonFormatter.confirmDeleteTag', { name: target.name }) || `Tag "${target.name}" has content. Delete it anyway?`,
        t('jsonFormatter.deleteTag') || 'Delete tag',
        { type: 'warning' }
      )
    } catch {
      return
    }
  }
  tags.value.splice(index, 1)
  if (activeTagId.value === id) {
    const next = tags.value[Math.min(index, tags.value.length - 1)]
    activeTagId.value = next.id
    jsonText.value = next.text
    errorMessage.value = ''
  }
  if (editingTagId.value === id) editingTagId.value = ''
  persistTags(true)
}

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
  initTags()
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
  syncActiveTagText()
  persistTags()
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
  clearTimeout(persistTimer)
  persistTags(true)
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

/* ── Editor surface (grows with content, no inner scrollbar) ────────── */
.json-auto-editor {
  flex: 1 0 auto;
  min-height: 220px;
  height: auto;
  overflow: visible;
  border-radius: 0 0 0.75rem 0.75rem;
}
.json-auto-editor .codemirror-host,
.json-auto-editor :deep(.cm-editor) {
  min-height: 220px;
  height: auto;
}
.json-auto-editor :deep(.cm-scroller) {
  height: auto;
  overflow-x: auto;
  overflow-y: hidden;
}
.json-auto-editor :deep(.cm-content) {
  min-height: 172px;
}

/* ── Editor-style tab strip (warm paper / ink palette) ──────────────── */
.json-tabs {
  --jt-accent: #0b6e53;
  --jt-accent-glow: rgba(11, 110, 83, 0.14);
  --jt-bar-bg: linear-gradient(180deg, #f3f1ea 0%, #edeae0 100%);
  --jt-bar-border: #e3e0d5;
  --jt-ink: #121614;
  --jt-ink-soft: rgba(18, 22, 20, 0.55);
  --jt-tab-bg: rgba(18, 22, 20, 0.035);
  --jt-tab-hover: rgba(18, 22, 20, 0.06);
  --jt-tab-active: #ffffff;
  --jt-dot-ring: rgba(18, 22, 20, 0.1);
  --jt-danger: #b91c1c;
  --jt-danger-bg: rgba(185, 28, 28, 0.06);
  --jt-remove-hover-bg: rgba(220, 38, 38, 0.12);
}
.dark .json-tabs {
  --jt-accent: #d6f25f;
  --jt-accent-glow: rgba(214, 242, 95, 0.16);
  --jt-bar-bg: linear-gradient(180deg, #1d2724 0%, #18211e 100%);
  --jt-bar-border: #2c3833;
  --jt-ink: #e6efe4;
  --jt-ink-soft: rgba(230, 239, 228, 0.55);
  --jt-tab-bg: rgba(230, 239, 228, 0.045);
  --jt-tab-hover: rgba(230, 239, 228, 0.08);
  --jt-tab-active: #202a27;
  --jt-dot-ring: rgba(230, 239, 228, 0.12);
  --jt-danger: #fca5a5;
  --jt-danger-bg: rgba(248, 113, 113, 0.08);
  --jt-remove-hover-bg: rgba(248, 113, 113, 0.16);
}

.json-tabs__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.5rem 0.875rem;
  padding: 0.5rem 0.75rem 0;
  min-height: 2.75rem;
  background: var(--jt-bar-bg);
  border: 1px solid var(--jt-bar-border);
  border-bottom: none;
  border-radius: 0.75rem 0.75rem 0 0;
}

.json-tabs__meta {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.6rem;
}

.json-tabs__eyebrow {
  font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--jt-ink);
}

.json-tabs__badge {
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--jt-ink-soft);
  padding: 0.14rem 0.45rem;
  border: 1px solid var(--jt-bar-border);
  border-radius: 999px;
  background: var(--jt-tab-bg);
}

.json-tabs__strip {
  display: flex;
  flex: 1 1 16rem;
  align-items: flex-end;
  gap: 0.25rem;
  min-width: 0;
  padding-top: 3px;
  overflow-x: auto;
  scrollbar-width: none;
}
.json-tabs__strip::-webkit-scrollbar { display: none; }

.tag-chip {
  --tag-dot: var(--jt-accent);
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  flex: 0 0 auto;
  max-width: 180px;
  padding: 0.45rem 0.6rem 0.52rem;
  font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1;
  color: var(--jt-ink-soft);
  background: var(--jt-tab-bg);
  border: 1px solid transparent;
  border-bottom: none;
  border-radius: 0.55rem 0.55rem 0 0;
  cursor: pointer;
  user-select: none;
  transition: color 0.16s ease, background 0.16s ease, transform 0.16s ease;
}
.tag-chip:hover {
  color: var(--jt-ink);
  background: var(--jt-tab-hover);
}
.tag-chip::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  border-radius: 0.55rem 0.55rem 0 0;
  background: var(--tag-dot);
  opacity: 0;
  transition: opacity 0.16s ease;
}
.tag-chip.is-active {
  color: var(--jt-ink);
  background: var(--jt-tab-active);
  border-color: var(--jt-bar-border);
  box-shadow: 0 -2px 8px var(--jt-accent-glow);
}
.tag-chip.is-active::before { opacity: 1; }
.tag-chip.is-editing {
  cursor: text;
  padding: 0.3rem 0.45rem 0.38rem;
}
.tag-chip.is-editing::before { opacity: 1; }

.tag-dot {
  width: 6px;
  height: 6px;
  flex: 0 0 auto;
  border-radius: 999px;
  background: var(--tag-dot);
  box-shadow: 0 0 0 2px var(--jt-dot-ring);
  transition: transform 0.16s ease;
}
.tag-chip.is-active .tag-dot { transform: scale(1.15); }

.tag-name {
  @apply truncate;
  max-width: 118px;
}

.tag-remove {
  display: inline-grid;
  place-items: center;
  width: 15px;
  height: 15px;
  margin-right: -3px;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1;
  color: var(--jt-ink-soft);
  opacity: 0;
  cursor: pointer;
  transition: opacity 0.15s ease, background 0.15s ease, color 0.15s ease;
}
.tag-chip:hover .tag-remove,
.tag-chip.is-active .tag-remove { opacity: 0.7; }
.tag-remove:hover {
  opacity: 1;
  background: var(--jt-remove-hover-bg);
  color: var(--jt-danger);
}

.tag-name-input {
  width: 7rem;
  padding: 0.2rem 0.35rem;
  border: 1px solid var(--jt-accent);
  border-radius: 0.3rem;
  font-family: inherit;
  font-size: inherit;
  color: var(--jt-ink);
  background: transparent;
  outline: none;
  box-shadow: 0 0 0 3px var(--jt-accent-glow);
}

.tag-add {
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  width: 1.7rem;
  height: 1.7rem;
  margin-bottom: 0.28rem;
  border-radius: 0.45rem;
  border: 1px dashed var(--jt-bar-border);
  color: var(--jt-ink-soft);
  cursor: pointer;
  transition: color 0.16s ease, border-color 0.16s ease, background 0.16s ease, transform 0.16s ease;
}
.tag-add svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
}
.tag-add:hover {
  color: var(--jt-accent);
  border-color: var(--jt-accent);
  background: var(--jt-accent-glow);
  transform: translateY(-1px);
}

.json-tabs__actions {
  display: inline-flex;
  align-items: center;
  padding-bottom: 0.65rem;
}
.json-tabs__sample {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--jt-accent);
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
}
.json-tabs__sample:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.json-tabs__error {
  padding: 0.4rem 0.8rem;
  font-size: 0.78rem;
  text-align: center;
  color: var(--jt-danger);
  background: var(--jt-danger-bg);
  border: 1px solid var(--jt-bar-border);
  border-top: 1px solid var(--jt-danger-bg);
}
</style>
