<template>
  <div>
    <el-form label-width="100px" class="mb-6">
      <el-form-item :label="tr('upload')">
        <input ref="fontInputRef" type="file" accept=".ttf,.otf,.woff,.woff2" @change="onFontFileChange" />
        <span v-if="fontName" class="ml-2 text-green-600">{{ tr('selected', { name: fontName }) }}</span>
        <span v-if="originSize" class="ml-4 text-xs text-gray-500">{{ prettySize(originSize) }}</span>
      </el-form-item>
      <el-form-item :label="tr('direction')">
        <el-radio-group v-model="outputType">
          <el-radio-button label="woff2">{{ tr('toWoff2') }}</el-radio-button>
          <el-radio-button label="ttf">{{ tr('toTtf') }}</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <p class="mb-5 text-sm text-gray-500">{{ tr('localProcessing') }}</p>
      <el-form-item>
        <el-button type="primary" :disabled="!fontBuffer || loading" @click="convertFont">{{ tr('start') }}</el-button>
        <el-button size="default" class="ml-2" @click="clearAll">{{ tr('clear') }}</el-button>
      </el-form-item>
    </el-form>
    <el-progress v-if="loading" :percentage="progress" class="mb-4" />
    <div v-if="downloadUrl" class="mt-6">
      <el-alert type="success" show-icon :title="tr('success')">
        <template #default>
          <p class="text-sm">
            {{ tr('original') }}: {{ prettySize(originSize) }} →
            {{ tr('converted') }}: {{ prettySize(convertedSize) }}
            ({{ tr('saving') }}: {{ savingsPercentage }}%)
          </p>
          <a :href="downloadUrl" :download="downloadName" class="text-primary underline">{{ tr('download') }}</a>
        </template>
      </el-alert>
    </div>
    <el-alert v-if="errorMsg" type="error" show-icon :title="tr('error')" class="mt-4" />
  </div>
</template>

<script setup>
// The TTF/WOFF2 converter widget, shared by `/ttf-to-woff2` and `/woff2-to-ttf`.
// Both pages run the same WebAssembly pipeline, so the only thing that differs is
// the copy namespace and which direction the radio starts on. Keeping the logic
// in one component means a fix to the conversion path cannot drift between them.
import { computed, ref } from 'vue'
import { ensureWoff2Support, getFontFormat, parseFontBuffer } from '~/composables/useFontTools'

const props = defineProps({
  // i18n namespace holding the upload/start/toWoff2/… labels.
  namespace: { type: String, default: 'fontConvert' },
  // Analytics tool id, so the two landing pages are reported separately.
  page: { type: String, default: 'ttf-to-woff2' },
  // Which direction the radio starts on before a file is chosen.
  initialOutput: { type: String, default: 'woff2' }
})

const { t } = useI18n()
const { trackStart, trackSuccess, trackError } = useToolAnalytics(props.page)

const tr = (key, params) => (params ? t(`${props.namespace}.${key}`, params) : t(`${props.namespace}.${key}`))

const fontBuffer = ref(null)
const fontName = ref('')
const sourceFormat = ref(null)
const outputType = ref(props.initialOutput)
const downloadUrl = ref('')
const downloadName = ref(`converted.${props.initialOutput}`)
const errorMsg = ref('')
const originSize = ref(0)
const convertedSize = ref(0)
const loading = ref(false)
const progress = ref(0)
const fontInputRef = ref(null)

const savingsPercentage = computed(() => originSize.value
  ? (((originSize.value - convertedSize.value) / originSize.value) * 100).toFixed(1)
  : '0.0')

function prettySize(size) {
  if (!size) return ''
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB'
  return (size / 1024 / 1024).toFixed(2) + ' MB'
}

function onFontFileChange(e) {
  const file = e.target.files[0]
  if (!file) return
  loadFontFile(file)
}

function loadFontFile(file) {
  const format = getFontFormat(file.name)
  fontName.value = file.name
  fontBuffer.value = null
  sourceFormat.value = null
  downloadUrl.value = ''
  errorMsg.value = ''
  originSize.value = file.size
  convertedSize.value = 0
  if (!format) {
    errorMsg.value = tr('noFile')
    return
  }

  file.arrayBuffer().then(async (buffer) => {
    try {
      await parseFontBuffer(buffer, format)
      fontBuffer.value = buffer
      sourceFormat.value = format
      trackStart({ input_format: format, input_size: file.size })
      // Smart default: converting FROM woff2 usually means going back to ttf.
      outputType.value = format === 'woff2' ? 'ttf' : 'woff2'
    } catch {
      errorMsg.value = tr('error')
    }
  }).catch(() => {
    errorMsg.value = tr('error')
  })
}

function clearAll() {
  fontBuffer.value = null
  fontName.value = ''
  sourceFormat.value = null
  originSize.value = 0
  convertedSize.value = 0
  downloadUrl.value = ''
  errorMsg.value = ''
  if (fontInputRef.value) fontInputRef.value.value = ''
}

async function convertFont() {
  if (!fontBuffer.value || !sourceFormat.value) return
  errorMsg.value = ''
  downloadUrl.value = ''
  convertedSize.value = 0
  loading.value = true
  progress.value = 20
  try {
    if (sourceFormat.value === 'woff2' || outputType.value === 'woff2') await ensureWoff2Support()
    const { Font } = await import('fonteditor-core')
    const font = Font.create(fontBuffer.value, {
      type: sourceFormat.value,
      hinting: true,
      compound2simple: true,
      combinePath: false
    })
    progress.value = 60
    const buffer = font.write({ type: outputType.value, hinting: true })
    const mime = outputType.value === 'ttf' ? 'font/ttf' : `font/${outputType.value}`
    const ext = `.${outputType.value}`
    const blob = new Blob([buffer], { type: mime })
    downloadName.value = fontName.value.replace(/\.\w+$/, '') + ext
    downloadUrl.value = URL.createObjectURL(blob)
    convertedSize.value = blob.size
    progress.value = 100
    trackSuccess({
      input_format: sourceFormat.value,
      output_format: outputType.value,
      input_size: originSize.value,
      output_size: blob.size
    })
  } catch (e) {
    trackError({ reason: 'convert_failed' })
    errorMsg.value = tr('error')
  } finally {
    setTimeout(() => { loading.value = false }, 300)
  }
}
</script>
