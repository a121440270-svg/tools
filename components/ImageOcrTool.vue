<template>
  <section class="tool-page">
    <div class="mx-auto mb-4 grid max-w-3xl gap-4 sm:grid-cols-2">
      <label class="block">
        <span class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('ocr.langLabel') }}</span>
        <select v-model="lang" :disabled="busy" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white" @change="onLangChange">
          <option v-for="option in langOptions" :key="option.value" :value="option.value">{{ t(option.label) }}</option>
        </select>
      </label>
      <label class="block">
        <span class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('ocr.layoutLabel') }}</span>
        <select v-model="psm" :disabled="busy" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
          <option value="11">{{ t('ocr.layoutSparse') }}</option>
          <option value="3">{{ t('ocr.layoutAuto') }}</option>
          <option value="6">{{ t('ocr.layoutBlock') }}</option>
        </select>
      </label>
    </div>
    <p class="mx-auto mb-4 max-w-3xl text-xs leading-5 text-slate-500 dark:text-slate-400">{{ t('ocr.layoutHint') }}</p>

    <div
      v-if="!file"
      class="drop-zone mx-auto flex max-w-3xl cursor-pointer flex-col items-center justify-center px-6 py-16 text-center"
      :class="{ 'dragging': dragging }"
      @click="fileInput?.click()"
      @drop.prevent="onDrop"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
    >
      <input ref="fileInput" class="visually-hidden" type="file" accept="image/*" @click.stop @change="onFileChange">
      <div class="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-accent/20 ring-1 ring-primary/30">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-8 w-8 text-primary">
          <path d="M4 7V5a1 1 0 011-1h2M20 7V5a1 1 0 00-1-1h-2M4 17v2a1 1 0 001 1h2M20 17v2a1 1 0 01-1 1h-2" />
          <path d="M8 9h8M8 12.5h8M8 16h5" />
        </svg>
      </div>
      <strong class="text-lg font-semibold text-slate-900 dark:text-white">{{ t('ocr.dropTitle') }}</strong>
      <span class="mt-2 text-sm text-slate-600 dark:text-slate-400">{{ t('ocr.dropHint') }}</span>
      <small class="mt-1 text-xs text-slate-500 dark:text-slate-500">{{ t('ocr.localNote') }}</small>
    </div>

    <div v-else class="mx-auto max-w-3xl">
      <div class="tool-card">
        <div class="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-700">
          <div class="flex min-w-0 items-center gap-3">
            <img :src="previewUrl" :alt="t('ocr.previewAlt')" class="h-14 w-14 rounded-lg border border-slate-200 object-cover dark:border-slate-700">
            <div class="min-w-0">
              <strong class="block truncate text-sm font-semibold text-slate-900 dark:text-white">{{ file.name }}</strong>
              <span class="text-xs text-slate-500 dark:text-slate-400">{{ formattedSize }}</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button class="btn-secondary" type="button" :disabled="busy" @click="fileInput?.click()">{{ t('ocr.replace') }}</button>
            <button class="btn-secondary" type="button" :disabled="busy" @click="reset">{{ t('ocr.clear') }}</button>
            <input ref="fileInput" class="visually-hidden" type="file" accept="image/*" @change="onFileChange">
          </div>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-3">
          <button class="btn-primary" type="button" :disabled="busy" @click="run">
            {{ busy ? t('ocr.running') : t('ocr.runButton') }}
          </button>
          <span v-if="busy" class="text-sm text-slate-600 dark:text-slate-300">{{ progressLabel }}</span>
          <span v-if="state === 'error'" class="text-sm text-red-600 dark:text-red-400">{{ errorMessage }}</span>
        </div>

        <div v-if="busy" class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div class="h-full rounded-full bg-primary transition-all" :style="{ width: Math.max(6, Math.round(progress * 100)) + '%' }" />
        </div>

        <p v-if="!engineLoaded && !busy" class="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">{{ t('ocr.firstRunNote') }}</p>
      </div>

      <div v-if="text || state === 'done'" class="tool-card mt-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-700">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>{{ t('ocr.charCount', { count: text.length }) }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ t('ocr.confidence', { value: Math.round(confidence) }) }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ t('ocr.elapsed', { value: (elapsedMs / 1000).toFixed(1) }) }}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button class="btn-secondary" type="button" :disabled="!text" @click="copyText">{{ copied ? t('ocr.copied') : t('ocr.copy') }}</button>
            <button class="btn-secondary" type="button" :disabled="!text" @click="downloadText">{{ t('ocr.download') }}</button>
          </div>
        </div>
        <textarea
          v-model="text"
          spellcheck="false"
          :aria-label="t('ocr.outputLabel')"
          class="mt-3 h-64 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-6 text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">{{ t('ocr.editHint') }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'

const { t, locale } = useI18n()

const MAX_BYTES = 15 * 1024 * 1024
const TESSERACT_SRC = '/ocr/tesseract.min.js'
const WORKER_PATH = '/ocr/ocr-worker.js'
const CORE_PATH = '/ocr/tesseract-core-simd-lstm.wasm.js'
const LANG_PATH = '/ocr/langs'

const fileInput = ref(null)
const file = ref(null)
const previewUrl = ref('')
const dragging = ref(false)
const state = ref('idle')
const progress = ref(0)
const progressStatus = ref('')
const confidence = ref(0)
const elapsedMs = ref(0)
const text = ref('')
const copied = ref(false)
const errorMessage = ref('')
const engineLoaded = ref(false)
const lang = ref(defaultLang())
const psm = ref('11')

const busy = computed(() => state.value === 'busy')

const langOptions = [
  { value: 'eng', label: 'ocr.langEnglish' },
  { value: 'chi_sim', label: 'ocr.langChinese' },
  { value: 'jpn', label: 'ocr.langJapanese' },
  { value: 'deu', label: 'ocr.langGerman' },
  { value: 'fra', label: 'ocr.langFrench' },
  { value: 'ara', label: 'ocr.langArabic' },
  { value: 'eng+chi_sim', label: 'ocr.langMixed' }
]

const progressLabel = computed(() => {
  if (progressStatus.value === 'engine') return t('ocr.statusEngine')
  if (progressStatus.value === 'lang') return t('ocr.statusLang', { percent: Math.round(progress.value * 100) })
  if (progressStatus.value === 'recognize') return t('ocr.statusRecognize')
  return t('ocr.running')
})

const formattedSize = computed(() => {
  if (!file.value) return ''
  const kb = file.value.size / 1024
  return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`
})

// A worker is expensive to build (engine download + language data), so it is
// kept at module scope and reused across re-runs and route changes.
let tesseractLib = null
let worker = null
let workerLang = ''

function defaultLang() {
  const map = { zh: 'chi_sim', ja: 'jpn', de: 'deu', fr: 'fra', ar: 'ara' }
  return map[locale.value] || 'eng'
}

function loadEngine() {
  if (tesseractLib) return Promise.resolve(tesseractLib)
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-ocr-engine]`)
    const done = () => {
      tesseractLib = window.Tesseract
      engineLoaded.value = true
      resolve(tesseractLib)
    }
    if (existing) {
      if (window.Tesseract) return done()
      existing.addEventListener('load', done)
      existing.addEventListener('error', () => reject(new Error('engine')))
      return
    }
    const script = document.createElement('script')
    script.src = TESSERACT_SRC
    script.async = true
    script.dataset.ocrEngine = 'true'
    script.addEventListener('load', done)
    script.addEventListener('error', () => reject(new Error('engine')))
    document.head.appendChild(script)
  })
}

async function ensureWorker() {
  const Tesseract = await loadEngine()
  if (worker && workerLang === lang.value) return worker
  if (worker) {
    await worker.terminate().catch(() => {})
    worker = null
  }
  progressStatus.value = 'engine'
  progress.value = 0.05
  worker = await Tesseract.createWorker(lang.value, 1, {
    workerPath: WORKER_PATH,
    corePath: CORE_PATH,
    langPath: LANG_PATH,
    gzip: true,
    logger: (message) => {
      if (message.status && /loading language|initializing api|recognizing text/.test(message.status)) {
        progressStatus.value = 'lang'
        progress.value = Math.min(0.95, 0.05 + (message.progress || 0) * 0.9)
      }
    }
  })
  workerLang = lang.value
  return worker
}

// Tesseract's chi_sim/jpn models emit a space between every CJK glyph; collapse
// those so copied text reads like real text instead of "论文 摘要".
const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/
function tidy(raw) {
  return raw
    .replace(new RegExp(`(${CJK.source})\\s+(?=${CJK.source})`, 'g'), '$1')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function onFileChange(event) {
  const picked = event.target.files?.[0]
  if (picked) acceptFile(picked)
  event.target.value = ''
}

function onDrop(event) {
  dragging.value = false
  const dropped = event.dataTransfer?.files?.[0]
  if (dropped) acceptFile(dropped)
}

function acceptFile(picked) {
  errorMessage.value = ''
  if (!picked.type.startsWith('image/')) {
    state.value = 'error'
    errorMessage.value = t('ocr.errorType')
    return
  }
  if (picked.size > MAX_BYTES) {
    state.value = 'error'
    errorMessage.value = t('ocr.errorSize')
    return
  }
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  file.value = picked
  previewUrl.value = URL.createObjectURL(picked)
  text.value = ''
  confidence.value = 0
  elapsedMs.value = 0
  state.value = 'idle'
  run()
}

async function run() {
  if (!file.value || busy.value) return
  state.value = 'busy'
  errorMessage.value = ''
  progress.value = 0.02
  progressStatus.value = 'engine'
  const started = performance.now()
  try {
    const activeWorker = await ensureWorker()
    await activeWorker.setParameters({ tessedit_pageseg_mode: String(psm.value) })
    progressStatus.value = 'recognize'
    progress.value = 0.96
    const { data } = await activeWorker.recognize(file.value)
    text.value = tidy(data.text || '')
    confidence.value = data.confidence || 0
    elapsedMs.value = performance.now() - started
    state.value = 'done'
    progress.value = 1
  } catch (error) {
    console.error('OCR failed', error)
    state.value = 'error'
    errorMessage.value = error?.message === 'engine' ? t('ocr.errorEngine') : t('ocr.errorGeneric')
  }
}

async function onLangChange() {
  if (file.value && !busy.value) await run()
}

async function copyText() {
  try {
    await navigator.clipboard.writeText(text.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1600)
  } catch (error) {
    console.error('Copy failed', error)
  }
}

function downloadText() {
  const blob = new Blob([text.value], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${(file.value?.name || 'image').replace(/\.[^.]+$/, '')}.txt`
  link.click()
  URL.revokeObjectURL(url)
}

function reset() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  file.value = null
  previewUrl.value = ''
  text.value = ''
  state.value = 'idle'
  errorMessage.value = ''
  confidence.value = 0
  elapsedMs.value = 0
  progress.value = 0
}

onBeforeUnmount(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>
