<template>
  <div class="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
    <header class="mb-6 reveal" style="--rd: 40ms">
      <p class="kicker">{{ tr('rgbHex.badge', 'Color tools') }}</p>
      <h1 class="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl dark:text-white">
        {{ tr('rgbHex.title', 'RGB / HEX Color Converter') }}
      </h1>
      <p class="mt-2 max-w-2xl text-base leading-6 text-slate-600 dark:text-slate-300">
        {{ tr('rgbHex.desc', 'Convert colors between RGB and HEX in both directions. Adjust values, preview the color live, and copy results instantly. Everything runs in your browser.') }}
      </p>
    </header>

    <section class="reveal overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900" style="--rd: 160ms">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:px-5">
        <div class="flex items-center gap-2">
          <span class="flex h-2.5 w-2.5 rounded-full bg-primary" />
          <span class="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{{ tr('rgbHex.workspace', 'Converter') }}</span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button class="btn-secondary" type="button" @click="randomColor">{{ tr('rgbHex.random', 'Random') }}</button>
          <button class="btn-secondary" type="button" @click="reset">{{ tr('rgbHex.reset', 'Reset') }}</button>
        </div>
      </div>

      <div class="grid gap-6 p-4 sm:p-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div class="space-y-5">
          <!-- HEX input -->
          <div>
            <div class="mb-2 flex items-center justify-between gap-2">
              <label for="hex-input" class="block text-sm font-medium text-slate-700 dark:text-white">HEX</label>
              <button class="text-xs font-medium text-primary hover:underline" type="button" @click="copyHex">{{ tr('rgbHex.copyHex', 'Copy HEX') }}</button>
            </div>
            <div class="flex gap-2">
              <div class="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">#</div>
              <input
                id="hex-input"
                v-model="hexInput"
                type="text"
                maxlength="7"
                spellcheck="false"
                autocomplete="off"
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-sm uppercase tracking-wide text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                placeholder="3B82F6"
                @input="onHexInput"
              />
            </div>
            <p v-if="hexError" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ hexError }}</p>
            <p v-else class="mt-2 text-xs text-slate-500 dark:text-slate-400">{{ tr('rgbHex.hexHint', 'Supports 3 or 6 digit HEX, with or without #.') }}</p>
          </div>

          <!-- RGB inputs -->
          <div>
            <div class="mb-2 flex items-center justify-between gap-2">
              <span class="block text-sm font-medium text-slate-700 dark:text-white">RGB</span>
              <button class="text-xs font-medium text-primary hover:underline" type="button" @click="copyRgb">{{ tr('rgbHex.copyRgb', 'Copy RGB') }}</button>
            </div>
            <div class="grid grid-cols-3 gap-3">
              <label class="block">
                <span class="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-red-500">R</span>
                <input
                  v-model.number="rgb.r"
                  type="number"
                  min="0"
                  max="255"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  @input="onRgbInput"
                />
              </label>
              <label class="block">
                <span class="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-green-600">G</span>
                <input
                  v-model.number="rgb.g"
                  type="number"
                  min="0"
                  max="255"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  @input="onRgbInput"
                />
              </label>
              <label class="block">
                <span class="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-500">B</span>
                <input
                  v-model.number="rgb.b"
                  type="number"
                  min="0"
                  max="255"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  @input="onRgbInput"
                />
              </label>
            </div>

            <div class="mt-4 space-y-3">
              <div v-for="channel in channels" :key="channel.key" class="flex items-center gap-3">
                <span class="w-4 font-mono text-[11px] font-semibold" :class="channel.labelClass">{{ channel.key.toUpperCase() }}</span>
                <input
                  v-model.number="rgb[channel.key]"
                  type="range"
                  min="0"
                  max="255"
                  class="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-primary dark:bg-slate-700"
                  @input="onRgbInput"
                />
                <span class="w-9 text-right font-mono text-xs text-slate-500 dark:text-slate-400">{{ rgb[channel.key] }}</span>
              </div>
            </div>
          </div>

          <!-- Output formats -->
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60">
            <p class="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{{ tr('rgbHex.values', 'Color values') }}</p>
            <div class="space-y-2">
              <div v-for="row in valueRows" :key="row.label" class="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 dark:bg-slate-900">
                <span class="text-xs font-medium text-slate-500 dark:text-slate-400">{{ row.label }}</span>
                <div class="flex items-center gap-2">
                  <code class="font-mono text-sm text-slate-800 dark:text-slate-100">{{ row.value }}</code>
                  <button
                    type="button"
                    class="rounded-md px-2 py-1 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    @click="copyValue(row.value, row.label)"
                  >{{ tr('rgbHex.copy', 'Copy') }}</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Preview -->
        <div class="space-y-4">
          <div>
            <p class="mb-2 block text-sm font-medium text-slate-700 dark:text-white">{{ tr('rgbHex.preview', 'Preview') }}</p>
            <div class="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
              <div class="h-56 w-full transition-colors duration-150 sm:h-72" :style="{ backgroundColor: hexColor }" />
              <div class="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/55 to-transparent px-4 py-4 text-white">
                <div>
                  <p class="font-mono text-lg font-semibold">{{ hexColor }}</p>
                  <p class="font-mono text-xs text-white/85">rgb({{ rgb.r }}, {{ rgb.g }}, {{ rgb.b }})</p>
                </div>
                <label class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-xs font-medium backdrop-blur-sm transition hover:bg-white/25">
                  <span>{{ tr('rgbHex.pick', 'Pick') }}</span>
                  <input type="color" :value="hexColor" class="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0" @input="onColorPicker" />
                </label>
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60">
            <p class="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{{ tr('rgbHex.contrast', 'Contrast check') }}</p>
            <div class="grid grid-cols-2 gap-3">
              <div class="rounded-xl border border-slate-200 p-4 text-center dark:border-slate-700" :style="{ backgroundColor: hexColor, color: '#FFFFFF' }">
                <p class="text-sm font-semibold">Aa</p>
                <p class="mt-1 text-[11px] opacity-90">White</p>
                <p class="mt-2 font-mono text-xs">{{ contrastWhite }}</p>
              </div>
              <div class="rounded-xl border border-slate-200 p-4 text-center dark:border-slate-700" :style="{ backgroundColor: hexColor, color: '#111827' }">
                <p class="text-sm font-semibold">Aa</p>
                <p class="mt-1 text-[11px] opacity-90">Dark</p>
                <p class="mt-2 font-mono text-xs">{{ contrastDark }}</p>
              </div>
            </div>
            <p class="mt-3 text-xs text-slate-500 dark:text-slate-400">{{ tr('rgbHex.contrastHint', 'WCAG contrast ratio against white and dark text. 4.5:1+ is readable for normal text.') }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { getToolFaq } from '~/data/tool-content'

const { t, te } = useI18n()
const tr = (key, fallback) => (te(key) ? t(key) : fallback)
const { trackSuccess, trackOneClick } = useToolAnalytics('rgb-hex-converter')

const rgb = reactive({ r: 59, g: 130, b: 246 })
const hexInput = ref('3B82F6')
const hexError = ref('')

const channels = [
  { key: 'r', labelClass: 'text-red-500' },
  { key: 'g', labelClass: 'text-green-600' },
  { key: 'b', labelClass: 'text-blue-500' },
]

const faqItems = computed(() => getToolFaq('/rgb-hex-converter'))

function clamp(n) {
  const num = Number(n)
  if (!Number.isFinite(num)) return 0
  return Math.min(255, Math.max(0, Math.round(num)))
}

function toHex(n) {
  return clamp(n).toString(16).padStart(2, '0').toUpperCase()
}

function normalizeHex(raw) {
  let v = String(raw || '').trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(v)) v = v.split('').map((c) => c + c).join('')
  if (/^[0-9a-fA-F]{6}$/.test(v)) return v.toUpperCase()
  return null
}

const hexColor = computed(() => `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`)
const rgbString = computed(() => `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)

const hsl = computed(() => {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  let s = 0
  const l = (max + min) / 2
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1))
    switch (max) {
      case r: h = ((g - b) / d) % 6; break
      case g: h = (b - r) / d + 2; break
      default: h = (r - g) / d + 4; break
    }
    h = Math.round(h * 60)
    if (h < 0) h += 360
  }
  return { h, s: Math.round(s * 100), l: Math.round(l * 100) }
})

const hslString = computed(() => `hsl(${hsl.value.h}, ${hsl.value.s}%, ${hsl.value.l}%)`)

const valueRows = computed(() => [
  { label: 'HEX', value: hexColor.value },
  { label: 'RGB', value: rgbString.value },
  { label: 'HSL', value: hslString.value },
  { label: 'CSS', value: `color: ${hexColor.value};` },
])

function luminance(channel) {
  const c = channel / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

function contrastRatio(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const L1 = 0.2126 * luminance(r) + 0.7152 * luminance(g) + 0.0722 * luminance(b)
  const white = (1 + 0.05) / (L1 + 0.05)
  const dark = (L1 + 0.05) / (0 + 0.05)
  return { white, dark }
}

function formatRatio(v) {
  return `${v.toFixed(2)}:1`
}

const contrastWhite = computed(() => formatRatio(contrastRatio(hexColor.value).white))
const contrastDark = computed(() => formatRatio(contrastRatio(hexColor.value).dark))

function syncHexFromRgb() {
  hexInput.value = `${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`
  hexError.value = ''
}

function onRgbInput() {
  rgb.r = clamp(rgb.r)
  rgb.g = clamp(rgb.g)
  rgb.b = clamp(rgb.b)
  syncHexFromRgb()
}

function onHexInput() {
  const raw = hexInput.value.trim()
  if (raw === '') {
    hexError.value = ''
    return
  }
  const normalized = normalizeHex(raw)
  if (!normalized) {
    hexError.value = tr('rgbHex.invalidHex', 'Enter a valid 3 or 6 digit HEX color (e.g. FF7A45).')
    return
  }
  hexError.value = ''
  hexInput.value = normalized
  rgb.r = parseInt(normalized.slice(0, 2), 16)
  rgb.g = parseInt(normalized.slice(2, 4), 16)
  rgb.b = parseInt(normalized.slice(4, 6), 16)
}

function onColorPicker(e) {
  const normalized = normalizeHex(e.target.value)
  if (!normalized) return
  hexInput.value = normalized
  rgb.r = parseInt(normalized.slice(0, 2), 16)
  rgb.g = parseInt(normalized.slice(2, 4), 16)
  rgb.b = parseInt(normalized.slice(4, 6), 16)
  hexError.value = ''
}

async function copyText(value, label) {
  let copied = false
  try {
    await navigator.clipboard.writeText(value)
    copied = true
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    textarea.setSelectionRange(0, textarea.value.length)
    copied = document.execCommand('copy')
    textarea.remove()
  }
  if (copied) {
    ElMessage.success(tr('rgbHex.copied', `${label} copied`))
    trackSuccess({ action: 'copy' })
  } else {
    ElMessage.error(tr('rgbHex.copyFail', 'Copy failed'))
  }
}

function copyHex() { copyText(hexColor.value, 'HEX') }
function copyRgb() { copyText(rgbString.value, 'RGB') }
function copyValue(value, label) { copyText(value, label) }

function randomColor() {
  rgb.r = Math.floor(Math.random() * 256)
  rgb.g = Math.floor(Math.random() * 256)
  rgb.b = Math.floor(Math.random() * 256)
  syncHexFromRgb()
  trackOneClick({ action: 'random' })
}

function reset() {
  rgb.r = 59
  rgb.g = 130
  rgb.b = 246
  syncHexFromRgb()
}

useToolSeo({
  title: computed(() => tr('rgbHex.seoTitle', 'RGB to HEX Converter - Convert RGB and Hex Colors Online')),
  description: computed(() => tr('rgbHex.seoDesc', 'Free RGB to HEX and HEX to RGB converter. Convert color codes both ways, preview colors live, copy CSS values, and check contrast. Runs locally in your browser.')),
  keywords: computed(() => 'rgb to hex, hex to rgb, rgb hex converter, color converter, hex color converter, rgb color code, css color converter, 16进制颜色转换, RGB转16进制'),
  featureList: computed(() => [
    'Convert RGB to HEX and HEX to RGB',
    'Live color preview and color picker',
    'Copy HEX, RGB, HSL and CSS values',
    'WCAG contrast ratio check',
    'Runs locally in your browser',
  ]),
  faqItems,
  translatedLocales: ['en'],
})
</script>
