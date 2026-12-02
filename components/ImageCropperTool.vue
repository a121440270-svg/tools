<template>
  <main class="tool-page">
    <header class="tool-header">
      <span class="tool-badge mb-4">{{ t('home.categories.image') }}</span>
      <h1>{{ tOr('imageTools.cropper.intentTitle', 'Crop Image Online') }}</h1>
      <p>{{ t('imageTools.cropper.description') }}</p>
    </header>

    <section v-if="!source" class="drop-zone mx-auto flex max-w-3xl flex-col items-center justify-center px-6 py-16 text-center" :class="{ dragging, dragover: dragging }" @click="fileInput?.click()" @drop.prevent="onDrop" @dragover.prevent="dragging = true" @dragleave.prevent="dragging = false" @dragenter.prevent="dragging = true">
      <input ref="fileInput" class="visually-hidden" type="file" accept="image/*,.svg" @click.stop @change="onFileChange" />
      <div class="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-accent/20 ring-1 ring-primary/30">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-8 w-8 text-primary">
          <path d="M12 3v12m0-12l-4 4m4-4l4 4"/>
          <path d="M3 15v2a2 2 0 002 2h14a2 2 0 002-2v-2"/>
        </svg>
      </div>
      <strong class="text-lg font-semibold text-slate-900 dark:text-white">{{ t('imageTools.uploadPrompt') }}</strong>
      <small class="mt-2 text-sm text-slate-600 dark:text-slate-400">{{ t('imageTools.localProcessing') }}</small>
    </section>

    <section v-else class="tool-card mt-6">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-700">
        <strong class="truncate text-base font-semibold text-slate-900 dark:text-white" :title="source.file.name">{{ source.file.name }}</strong>
        <button type="button" class="btn-secondary" @click="clearImage">{{ t('imageTools.cropper.chooseAnother') }}</button>
        <input ref="fileInput" class="visually-hidden" type="file" accept="image/*,.svg" @change="onFileChange" />
      </div>

      <div class="mt-4 flex flex-wrap items-end gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700 dark:bg-slate-800/40">
        <fieldset class="flex w-full flex-col gap-2">
          <legend class="text-sm font-medium text-slate-700 dark:text-slate-300">{{ t('imageTools.cropper.aspectRatio') }}</legend>
          <div class="ratio-grid">
            <button
              v-for="ratio in ratios"
              :key="ratio.id"
              type="button"
              class="ratio-card"
              :class="isActiveRatio(ratio.value) ? 'ratio-card-active' : ''"
              :aria-pressed="isActiveRatio(ratio.value)"
              @click="selectRatio(ratio.value, ratio.id)"
            >
              <span class="ratio-preview" aria-hidden="true">
                <span class="ratio-box" :style="{ aspectRatio: ratio.shape }" />
              </span>
              <span class="ratio-scene">{{ ratio.scene }}</span>
              <span class="ratio-size">{{ ratio.label }}</span>
            </button>
          </div>
          <div v-if="showPreset" class="mt-1 flex flex-wrap items-center gap-2">
            <span class="text-xs text-slate-500 dark:text-slate-400">{{ presetHint }}</span>
            <button type="button" class="btn-secondary" @click="applySavedPreset">{{ tOr('imageTools.cropper.useLastSettings', 'Use last settings') }}</button>
          </div>
        </fieldset>
        <label class="flex flex-col text-sm text-slate-600 dark:text-slate-400">{{ t('imageTools.resizer.outputFormat') }}
          <select v-model="format" class="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WebP</option>
          </select>
        </label>
        <button class="btn-primary" type="button" :disabled="processing || !hasSelection" @click="cropImage">{{ processing ? t('imageTools.processing') : t('imageTools.cropper.cropButton') }}</button>
        <a v-if="resultUrl" class="btn-secondary" :href="resultUrl" :download="resultName">{{ t('imageTools.download') }}</a>
      </div>

      <p class="mt-3 text-sm text-slate-600 dark:text-slate-400">{{ source.width }} × {{ source.height }} · {{ cropWidth }} × {{ cropHeight }}</p>
      <div ref="stage" class="relative mx-auto mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60" :style="stageStyle" @pointerdown="startSelection" @pointermove="updateSelection" @pointerup="finishSelection" @pointercancel="finishSelection">
        <img :src="source.url" :alt="source.file.name" draggable="false" class="h-full w-full select-none" />
        <div v-if="hasSelection" class="absolute z-10" :style="maskStyle">
          <div class="absolute -top-full left-0 w-full bg-black/50" style="height: 200vh"></div>
          <div class="absolute top-0 -left-full h-full bg-black/50" style="width: 200vw"></div>
          <div class="absolute right-0 top-0 h-full w-[200vw] translate-x-full bg-black/50"></div>
          <div class="absolute bottom-0 left-0 h-[200vh] w-full translate-y-full bg-black/50"></div>
          <div class="absolute inset-0 ring-2 ring-white shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"></div>
        </div>
      </div>
      <p v-if="errorMessage" class="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300" role="alert">{{ errorMessage }}</p>
      <div v-if="resultUrl" class="mt-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/60">
        <span class="text-sm font-medium text-slate-700 dark:text-slate-300">{{ t('imageTools.result') }}</span>
        <img :src="resultUrl" :alt="t('imageTools.outputPreview', { name: resultName })" class="mt-3 max-h-[60vh] rounded-lg shadow-sm" />
        <div class="result-next">
          <button v-if="!presetSaved" type="button" class="btn-secondary" @click="saveCurrentPreset">
            {{ tOr('imageTools.cropper.savePreset', 'Save this crop setup') }}
          </button>
          <span v-else class="result-saved">{{ tOr('imageTools.cropper.presetSaved', 'Crop setup saved in this browser') }}</span>
          <NuxtLinkLocale
            to="/image-compress"
            class="result-next-link"
            @click="trackHandoff({ target: 'image-compress', from: 'image-cropper' })"
          >{{ tOr('imageTools.cropper.nextCompress', 'Compress the result') }}</NuxtLinkLocale>
          <NuxtLinkLocale
            to="/merge-images"
            class="result-next-link"
            @click="trackHandoff({ target: 'merge-images', from: 'image-cropper' })"
          >{{ tOr('imageTools.cropper.nextMerge', 'Merge with other images') }}</NuxtLinkLocale>
          <NuxtLinkLocale
            to="/image-converter"
            class="result-next-link"
            @click="trackHandoff({ target: 'image-converter', from: 'image-cropper' })"
          >{{ tOr('imageTools.cropper.nextConvert', 'Convert the format') }}</NuxtLinkLocale>
        </div>
      </div>
    </section>

    <footer class="mt-6 text-sm text-slate-500 dark:text-slate-400">{{ t('imageTools.localProcessing') }}</footer>
    <nav class="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200 pt-6 text-sm dark:border-slate-700" :aria-label="t('imageTools.relatedTitle')">
      <NuxtLinkLocale to="/image-resizer" class="text-primary transition hover:underline">{{ t('imageTools.resizer.title') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/image-converter" class="text-primary transition hover:underline">{{ t('imageTools.converter.title') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/image-aspect-ratio" class="text-primary transition hover:underline">{{ t('imageTools.related.aspectRatio') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/merge-images" class="text-primary transition hover:underline">{{ t('mergeTool.navTitle') }}</NuxtLinkLocale>
    </nav>
  </main>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { encodeCanvas, fileStem, loadLocalImage } from '~/composables/useImageTools'
import { useLocalToolPresets, formatSavedAt } from '~/composables/useLocalToolPresets'
import { useToolAnalytics } from '~/composables/useToolAnalytics'

const { t } = useI18n()
const route = useRoute()

function tOr(key, fallback) {
  const value = t(key)
  return value && value !== key ? value : fallback
}

const { trackSuccess, trackOneClick, trackConfigSave, trackConfigReuse, trackHandoff } = useToolAnalytics('image-cropper')
const {
  preset: savedPreset,
  load: loadPreset,
  save: savePreset
} = useLocalToolPresets('image-cropper')
const showPreset = ref(false)
const presetSaved = ref(false)

const ratios = computed(() => [
  { id: 'free', value: null, label: tOr('imageTools.cropper.free', 'Free'), scene: tOr('imageTools.cropper.sceneFree', 'Freeform'), shape: '1' },
  { id: 'square', value: 1, label: '1:1', scene: tOr('imageTools.cropper.sceneInstagram', 'Instagram 1:1'), shape: '1' },
  { id: 'portrait45', value: 4 / 5, label: '4:5', scene: tOr('imageTools.cropper.scenePortrait', 'Portrait 4:5'), shape: '4 / 5' },
  { id: 'landscape43', value: 4 / 3, label: '4:3', scene: tOr('imageTools.cropper.sceneClassic', 'Classic 4:3'), shape: '4 / 3' },
  { id: 'wide169', value: 16 / 9, label: '16:9', scene: tOr('imageTools.cropper.sceneYouTube', 'YouTube 16:9'), shape: '16 / 9' },
  { id: 'portrait916', value: 9 / 16, label: '9:16', scene: tOr('imageTools.cropper.sceneStory', 'Story 9:16'), shape: '9 / 16' },
  { id: 'idPhoto', value: 35 / 45, label: tOr('imageTools.cropper.idPhoto', 'ID photo'), scene: tOr('imageTools.cropper.sceneIdPhoto', 'Passport / ID'), shape: '35 / 45' }
])

const RATIO_ALIASES = {
  free: null,
  '1:1': 1,
  '1x1': 1,
  square: 1,
  instagram: 1,
  '4:5': 4 / 5,
  '4x5': 4 / 5,
  '5:4': 5 / 4,
  '4:3': 4 / 3,
  '4x3': 4 / 3,
  '3:4': 3 / 4,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
  story: 9 / 16,
  '3:2': 3 / 2,
  '2:3': 2 / 3,
  id: 35 / 45,
  passport: 35 / 45,
  visa: 35 / 45
}

const FORMAT_ALIASES = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp'
}

function parseRatioParam(raw) {
  if (raw === undefined || raw === null) return undefined
  const value = String(raw).trim().toLowerCase()
  if (!value) return undefined
  if (value in RATIO_ALIASES) return RATIO_ALIASES[value]
  if (/^[\d.]+\s*[:x/]\s*[\d.]+$/.test(value)) {
    const [width, height] = value.split(/[:x/]/).map(Number)
    if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) return width / height
  }
  const numeric = Number(value)
  return Number.isFinite(numeric) && numeric > 0 ? numeric : undefined
}

const presetHint = computed(() => {
  if (!savedPreset.value) return ''
  return `${tOr('imageTools.cropper.presetHint', 'You saved a crop setup')} · ${formatSavedAt(savedPreset.value.savedAt)}`
})

const source = ref(null)
const fileInput = ref(null)
const stage = ref(null)
const dragging = ref(false)
const activeRatio = ref(null)
const format = ref('image/png')
const selection = ref(null)
const pointerStart = ref(null)
const processing = ref(false)
const errorMessage = ref('')
const resultUrl = ref('')
const resultName = ref('')
const hasSelection = computed(() => selection.value?.width > 0.002 && selection.value?.height > 0.002)
const cropWidth = computed(() => hasSelection.value ? Math.round(selection.value.width * source.value.width) : 0)
const cropHeight = computed(() => hasSelection.value ? Math.round(selection.value.height * source.value.height) : 0)
const maskStyle = computed(() => ({
  left: `${selection.value.x * 100}%`,
  top: `${selection.value.y * 100}%`,
  width: `${selection.value.width * 100}%`,
  height: `${selection.value.height * 100}%`
}))
const stageStyle = computed(() => ({
  width: `min(100%, ${Math.min(2000, 560 * source.value.width / source.value.height)}px)`,
  aspectRatio: `${source.value.width} / ${source.value.height}`
}))

useHead(() => ({
  title: t('imageTools.cropper.seoTitle'),
  meta: [
    { name: 'description', content: t('imageTools.cropper.seoDescription') },
    { name: 'keywords', content: t('imageTools.cropper.seoKeywords') }
  ]
}))

function centeredSelection(ratio) {
  if (!ratio) return { x: 0, y: 0, width: 1, height: 1 }
  const imageRatio = source.value.width / source.value.height
  if (imageRatio > ratio) {
    const width = ratio / imageRatio
    return { x: (1 - width) / 2, y: 0, width, height: 1 }
  }
  const height = imageRatio / ratio
  return { x: 0, y: (1 - height) / 2, width: 1, height }
}

function selectRatio(ratio, id) {
  activeRatio.value = ratio
  selection.value = centeredSelection(ratio)
  clearResult()
  trackOneClick({ action: 'crop_ratio_preset', ratio: id || (ratio === null ? 'free' : String(ratio)) })
}

function isActiveRatio(value) {
  if (activeRatio.value === null || value === null) return activeRatio.value === value
  return Math.abs(activeRatio.value - value) < 1e-6
}

function saveCurrentPreset() {
  const config = {
    ratio: activeRatio.value === null ? 'free' : activeRatio.value,
    format: format.value
  }
  savePreset(config)
  presetSaved.value = true
  trackConfigSave({ ratio: String(config.ratio), format: config.format, source: 'crop-result' })
}

function applySavedPreset() {
  const saved = loadPreset()
  const config = saved?.config
  if (!config) return
  const ratio = typeof config.ratio === 'number' ? config.ratio : null
  activeRatio.value = ratio
  if (source.value) selection.value = centeredSelection(ratio)
  if (typeof config.format === 'string' && config.format.startsWith('image/')) format.value = config.format
  clearResult()
  trackConfigReuse({ ratio: String(config.ratio ?? 'free'), format: config.format || '' })
  trackOneClick({ action: 'reuse_crop_setup' })
}

// Prefill from deep links such as /image-cropper?ratio=4:5&format=webp
function applyQueryPrefill() {
  const ratioValue = parseRatioParam(route?.query?.ratio)
  if (ratioValue !== undefined) {
    activeRatio.value = ratioValue
    if (source.value) selection.value = centeredSelection(ratioValue)
  }
  const formatKey = String(route?.query?.format || '').trim().toLowerCase().replace('image/', '')
  if (FORMAT_ALIASES[formatKey]) format.value = FORMAT_ALIASES[formatKey]
}

applyQueryPrefill()

async function addFile(file) {
  if (!file) return
  clearImage()
  try {
    const loaded = await loadLocalImage(file)
    const width = loaded.image.naturalWidth
    const height = loaded.image.naturalHeight
    if (!width || !height || width * height > 100_000_000) {
      URL.revokeObjectURL(loaded.url)
      throw new Error(t('imageTools.converter.imageTooLarge'))
    }
    source.value = { file, url: loaded.url, image: loaded.image, width, height }
    selection.value = centeredSelection(activeRatio.value)
    errorMessage.value = ''
  } catch (error) {
    errorMessage.value = error?.message || t('imageTools.cropper.loadError')
  }
}

function onFileChange(event) {
  addFile(event.target.files?.[0])
  event.target.value = ''
}

function onDrop(event) {
  dragging.value = false
  addFile(event.dataTransfer?.files?.[0])
}

function clearResult() {
  if (resultUrl.value) URL.revokeObjectURL(resultUrl.value)
  resultUrl.value = ''
  resultName.value = ''
  presetSaved.value = false
}

watch(format, clearResult)

function clearImage() {
  clearResult()
  if (source.value?.url) URL.revokeObjectURL(source.value.url)
  source.value = null
  selection.value = null
  errorMessage.value = ''
}

function pointFromEvent(event) {
  const bounds = stage.value.getBoundingClientRect()
  return {
    x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
    y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))
  }
}

function startSelection(event) {
  if (processing.value || !stage.value) return
  stage.value.setPointerCapture(event.pointerId)
  pointerStart.value = pointFromEvent(event)
  selection.value = { x: pointerStart.value.x, y: pointerStart.value.y, width: 0, height: 0 }
  clearResult()
}

function updateSelection(event) {
  if (!pointerStart.value || !source.value) return
  const point = pointFromEvent(event)
  let width = Math.max(0, point.x - pointerStart.value.x)
  let height = Math.max(0, point.y - pointerStart.value.y)
  if (activeRatio.value) {
    const selectionRatio = activeRatio.value * source.value.height / source.value.width
    if (width / Math.max(height, 0.0001) > selectionRatio) width = height * selectionRatio
    else height = width / selectionRatio
  }
  width = Math.min(width, 1 - pointerStart.value.x)
  height = Math.min(height, 1 - pointerStart.value.y)
  selection.value = { x: pointerStart.value.x, y: pointerStart.value.y, width, height }
}

function finishSelection() {
  pointerStart.value = null
}

async function cropImage() {
  if (!source.value || !hasSelection.value) return
  processing.value = true
  errorMessage.value = ''
  try {
    const x = Math.round(selection.value.x * source.value.width)
    const y = Math.round(selection.value.y * source.value.height)
    const width = Math.min(source.value.width - x, Math.round(selection.value.width * source.value.width))
    const height = Math.min(source.value.height - y, Math.round(selection.value.height * source.value.height))
    if (width < 1 || height < 1) throw new Error(t('imageTools.cropper.invalidSelection'))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error(t('imageTools.cropper.cropError'))
    if (format.value === 'image/jpeg') {
      context.fillStyle = '#fff'
      context.fillRect(0, 0, width, height)
    }
    context.drawImage(source.value.image, x, y, width, height, 0, 0, width, height)
    const blob = await encodeCanvas(canvas, format.value)
    clearResult()
    resultUrl.value = URL.createObjectURL(blob)
    resultName.value = `${fileStem(source.value.file.name)}-cropped.${format.value.split('/')[1].replace('jpeg', 'jpg')}`
    trackSuccess({
      ratio: activeRatio.value === null ? 'free' : String(activeRatio.value),
      format: format.value,
      output_width: width,
      output_height: height,
      output_bytes: blob.size
    })
  } catch (error) {
    errorMessage.value = error?.message || t('imageTools.cropper.cropError')
  } finally {
    processing.value = false
  }
}

onMounted(() => {
  showPreset.value = !!loadPreset()
})

onBeforeUnmount(clearImage)
</script>

<style scoped>
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }

.ratio-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
  width: 100%;
}

.ratio-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 6px 7px;
  border: 1px solid rgb(var(--border));
  border-radius: 12px;
  background: rgb(var(--card));
  color: rgb(var(--foreground) / 0.72);
  font: inherit;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}

.ratio-card:hover {
  border-color: rgb(var(--primary) / 0.55);
}

.ratio-card-active {
  border-color: rgb(var(--primary));
  background: rgb(var(--primary) / 0.1);
  color: rgb(var(--primary));
  box-shadow: inset 0 0 0 1px rgb(var(--primary) / 0.35);
}

.ratio-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 38px;
}

.ratio-box {
  display: block;
  width: auto;
  height: 100%;
  max-height: 32px;
  border: 1.5px solid currentColor;
  border-radius: 3px;
  background: rgb(var(--primary) / 0.08);
}

.ratio-scene {
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
}

.ratio-size {
  font-size: 0.68rem;
  opacity: 0.65;
}

.result-next {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid rgb(var(--border));
}

.result-saved {
  color: rgb(var(--primary));
  font-size: 0.82rem;
  font-weight: 600;
}

.result-next-link {
  color: rgb(var(--primary));
  font-size: 0.84rem;
  font-weight: 600;
  text-decoration: none;
}

.result-next-link:hover {
  text-decoration: underline;
}
</style>

<style>
.dark .cropper-tool { --ink: #e4ece8; --muted: #b3c1bb; --line: #3a4943; }
.dark .cropper-tool .drop-zone { background: repeating-linear-gradient(135deg, #202d28 0, #202d28 14px, #26352f 14px, #26352f 28px); }
.dark .cropper-tool .format-field select, .dark .cropper-tool .secondary { color: var(--ink); background: #1c2924; }
.dark .cropper-tool .related a { color: #7bd8b6; }
</style>