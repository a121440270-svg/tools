<template>
  <div class="max-w-3xl mx-auto py-10">
        <h1 class="text-3xl font-bold mb-4">{{ t('font.h1') }}</h1>
    <p class="mb-4 text-gray-600 text-base leading-7">
      {{ t('font.lead') }}
    </p>
    <ul class="mb-6 grid gap-2 text-sm text-gray-600 sm:grid-cols-3 dark:text-slate-300">
      <li class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">🔒 {{ t('font.trust.local') }}</li>
      <li class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-blue-800 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-200">📊 {{ t('font.trust.compare') }}</li>
      <li class="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900/40">⚡ {{ t('font.trust.formats') }}</li>
    </ul>
    <!-- Intent presets: one click fills mode/preset/output, using exactly the
         same query keys as the deep links (?mode=&preset=&output=). -->
    <div v-if="presetsReady && savedPreset" class="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
      <div class="text-sm text-gray-700 dark:text-slate-200">
        <span class="font-semibold">💾 {{ tr('font.preset.saved_hint', 'Use your last setup') }}</span>
        <span class="ml-1 text-gray-500">{{ savedPresetSummary }}</span>
      </div>
      <button type="button" class="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-white" @click="restorePreset">{{ tr('font.preset.restore', 'Restore in one click') }}</button>
    </div>
    <section class="mb-6">
      <h2 class="mb-2 text-sm font-semibold text-gray-700 dark:text-slate-200">{{ tr('font.intent.title', 'Pick a goal — we fill the settings for you') }}</h2>
      <div class="grid gap-3 sm:grid-cols-3">
        <button v-for="card in intentCards" :key="card.id" type="button" class="group rounded-xl border border-gray-200 bg-white p-4 text-left transition hover:border-primary hover:shadow-sm dark:border-slate-700 dark:bg-slate-900/60" @click="applyIntentCard(card)">
          <span class="text-xl" aria-hidden="true">{{ card.icon }}</span>
          <strong class="mt-1 block text-sm text-gray-900 dark:text-slate-100">{{ card.title }}</strong>
          <span class="mt-1 block text-xs leading-5 text-gray-500 dark:text-slate-400">{{ card.desc }}</span>
          <span class="mt-2 inline-block text-xs font-medium text-primary">{{ tr('font.intent.apply', 'Use this setup →') }}</span>
        </button>
      </div>
    </section>
    <el-form :label-width="'100px'" class="mb-6">
      <el-form-item :label="t('font.upload')">
        <div class="w-full">
          <div class="flex flex-wrap items-center gap-2">
            <input type="file" accept=".ttf,.otf,.woff,.woff2" @change="onFontFileChange" ref="fontInputRef" />
            <button type="button" class="text-sm text-primary underline" :disabled="sampleLoading" @click="loadSampleFont">{{ sampleLoading ? '...' : t('font.sample_load') }}</button>
          </div>
          <p class="mt-1 text-xs text-gray-500">{{ t('font.upload_hint') }}</p>
          <p class="mt-1 text-xs text-gray-500">{{ t('font.sample_hint') }}</p>
          <div v-if="fontName" class="mt-1 text-sm text-green-600">{{ t('font.selected', { name: fontName }) }} <span v-if="originSize" class="ml-2 text-xs text-gray-500">{{ t('font.origin_size', { size: prettySize(originSize) }) }}</span></div>
        </div>
      </el-form-item>
      <el-form-item :label="t('font.input_chars')">
        <el-radio-group v-model="inputMode" class="mb-3">
          <el-radio-button label="text">{{ t('font.custom_text') }}</el-radio-button>
          <el-radio-button label="range">{{ t('font.unicode_range') }}</el-radio-button>
          <el-radio-button label="preset">{{ t('font.language_preset') }}</el-radio-button>
        </el-radio-group>
        <el-input v-if="inputMode === 'text'" v-model="charInput" type="textarea" :rows="3" :placeholder="t('font.input_placeholder')" />
        <el-input v-else-if="inputMode === 'range'" v-model="rangeInput" type="textarea" :rows="2" placeholder="U+0000-00FF, U+4E00-9FFF" />
        <el-select v-else v-model="selectedPreset" class="w-full" @change="applyPreset">
          <el-option v-for="preset in languagePresets" :key="preset.value" :label="t(`font.preset_${preset.value.replace(/-/g,'_')}`, preset.label)" :value="preset.value" />
        </el-select>
        <div class="mt-2 text-xs text-gray-500 flex flex-wrap gap-x-4 gap-y-1">
          <span>{{ t('font.requested_chars') }}: {{ subsetAnalysis.requested.length }}</span>
          <span>{{ t('font.kept_chars') }}: {{ subsetAnalysis.selected.length }}</span>
          <span :class="missingCodePoints.length ? 'text-amber-600' : ''">{{ t('font.missing_chars') }}: {{ missingCodePoints.length }}</span>
          <span>{{ t('font.coverage') }}: {{ coveragePercent }}%</span>
        </div>
        <p v-if="rangeError" class="mt-1 text-xs text-red-600">{{ rangeError === 'too_large' ? t('font.range_too_large') : t('font.range_invalid') }}</p>
        <div v-if="fontBuffer && missingCodePoints.length" class="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-200">
          <p>{{ t('font.missing_warning', { count: missingCodePoints.length }) }}</p>
          <div class="mt-2 flex flex-wrap gap-1 font-mono text-xs">
            <span v-for="cp in missingPreview" :key="cp" class="rounded border border-amber-300 px-1.5 py-0.5 dark:border-amber-700" :title="formatCodePoint(cp)">{{ String.fromCodePoint(cp) }}</span>
            <span v-if="missingCodePoints.length > missingPreview.length" class="px-1">+{{ missingCodePoints.length - missingPreview.length }}</span>
          </div>
          <div class="mt-2 flex gap-3">
            <button type="button" class="underline" @click="copyMissingChars">{{ t('font.copy_missing') }}</button>
            <NuxtLinkLocale :to="{ path: '/font-unicode-checker' }" class="underline">{{ t('font.check_missing') }}</NuxtLinkLocale>
          </div>
        </div>
      </el-form-item>
      <el-form-item :label="t('font.upload_text')">
        <input type="file" accept=".txt" @change="onTextFileChange" ref="textInputRef" />
        <span v-if="textName" class="ml-2 text-green-600">{{ t('font.text_selected', { name: textName }) }}</span>
      </el-form-item>
      <el-form-item :label="t('font.output_type')">
        <el-radio-group v-model="outputType">
          <el-radio-button v-for="type in outputTypes" :key="type.value" :label="type.value">
            {{ type.label }}<span v-if="type.recommended" class="recommended-badge ml-1 text-[10px] font-semibold">({{ t('font.recommended') }})</span>
          </el-radio-button>
        </el-radio-group>
        <p class="mt-2 text-xs text-gray-500">{{ t('font.output_hint') }}</p>
      </el-form-item>
      <p class="mb-5 text-sm text-gray-500">{{ t('font.local_processing') }}</p>
      <el-form-item>
        <el-button type="primary" :disabled="!fontBuffer || !selectedCodePoints.length || loading || !!rangeError" @click="extractFont">{{ t('font.start') }}</el-button>
        <el-button size="default" class="ml-2" @click="clearAll">{{ t('font.clear') }}</el-button>
      </el-form-item>
      <p v-if="fontBuffer && !selectedCodePoints.length && !rangeError" class="text-xs text-amber-600">{{ t('font.no_keepable_chars') }}</p>
    </el-form>
    <el-progress v-if="loading" :percentage="progress" class="mb-4" />
    <div v-if="downloadUrl" class="mt-6 space-y-4">
      <el-alert type="success" show-icon :title="t('font.success')">
        <template #default>
          <div class="flex flex-wrap items-center gap-3">
            <button type="button" class="rounded bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-60" :disabled="zipLoading" @click="downloadZipPackage">
              {{ zipLoading ? '...' : tr('font.download_package', 'Download ready-to-use package (with @font-face)') }}
            </button>
            <a :href="downloadUrl" :download="downloadName" class="text-sm text-gray-600 underline dark:text-slate-300">{{ tr('font.download_single', 'Download font file only') }}</a>
            <span class="text-xs text-gray-400">{{ t('font.only_glyphs') }}</span>
          </div>
        </template>
      </el-alert>

      <div class="rounded-xl border border-gray-200 p-4 dark:border-slate-700">
        <div class="mb-3 flex items-center justify-between gap-3">
          <h2 class="text-lg font-semibold">{{ t('font.before_after') }}</h2>
          <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">{{ t('font.saved_label') }} {{ reductionPercentage }}%</span>
        </div>
        <div class="space-y-3">
          <div>
            <div class="mb-1 flex justify-between text-xs text-gray-500"><span>{{ t('font.before_label') }}</span><span>{{ prettySize(originSize) }}</span></div>
            <div class="h-3 rounded-full bg-gray-200 dark:bg-slate-700"><div class="h-3 rounded-full bg-slate-400" style="width:100%"></div></div>
          </div>
          <div>
            <div class="mb-1 flex justify-between text-xs text-gray-500"><span>{{ t('font.after_label') }}</span><span class="font-medium text-green-700 dark:text-green-300">{{ prettySize(compressedSize) }}</span></div>
            <div class="h-3 rounded-full bg-gray-200 dark:bg-slate-700"><div class="h-3 rounded-full bg-emerald-500 transition-all" :style="{ width: Math.max(4, Math.min(100, (compressedSize / Math.max(originSize, 1)) * 100)) + '%' }"></div></div>
          </div>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div class="border-l-2 border-gray-300 pl-3"><div class="text-xs text-gray-500">{{ t('font.original_size') }}</div><strong>{{ prettySize(originSize) }}</strong></div>
          <div class="border-l-2 border-green-600 pl-3"><div class="text-xs text-gray-500">{{ t('font.optimized_size') }}</div><strong>{{ prettySize(compressedSize) }}</strong></div>
          <div class="border-l-2 border-blue-600 pl-3"><div class="text-xs text-gray-500">{{ t('font.saved_size') }}</div><strong>{{ prettySize(Math.max(0, originSize - compressedSize)) }}</strong></div>
          <div class="border-l-2 border-amber-500 pl-3"><div class="text-xs text-gray-500">{{ t('font.coverage') }}</div><strong>{{ coveragePercent }}%</strong></div>
        </div>
      </div>

      <div class="rounded-xl border border-gray-200 p-4 dark:border-slate-700">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-lg font-semibold">{{ tr('font.insight_title', 'What this subset keeps') }}</h2>
          <span v-if="missingCodePoints.length" class="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">{{ t('font.missing_chars') }}: {{ missingCodePoints.length }}</span>
          <span v-else class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">{{ tr('font.insight_complete', 'All requested characters found') }}</span>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div class="border-l-2 border-blue-600 pl-3"><div class="text-xs text-gray-500">{{ t('font.glyph_count') }}</div><strong>{{ originalGlyphCount.toLocaleString() }} → {{ remainingGlyphCount.toLocaleString() }}</strong></div>
          <div class="border-l-2 border-green-600 pl-3"><div class="text-xs text-gray-500">{{ t('font.kept_chars') }}</div><strong>{{ subsetAnalysis.selected.length.toLocaleString() }} / {{ subsetAnalysis.requested.length.toLocaleString() }}</strong></div>
          <div class="border-l-2 border-amber-500 pl-3"><div class="text-xs text-gray-500">{{ t('font.missing_chars') }}</div><strong :class="missingCodePoints.length ? 'text-amber-600' : ''">{{ missingCodePoints.length }}</strong></div>
          <div class="border-l-2 border-slate-400 pl-3"><div class="text-xs text-gray-500">{{ t('font.coverage') }}</div><strong>{{ coveragePercent }}%</strong></div>
        </div>
        <div v-if="missingCodePoints.length" class="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          <span>{{ t('font.missing_warning', { count: missingCodePoints.length }) }}</span>
          <button type="button" class="rounded bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white" @click="copyMissingChars">{{ t('font.copy_missing') }}</button>
          <NuxtLinkLocale :to="{ path: '/font-unicode-checker' }" class="underline">{{ t('font.check_missing') }}</NuxtLinkLocale>
        </div>
      </div>

      <div class="rounded-xl border border-gray-200 p-4 dark:border-slate-700">
        <h2 class="text-lg font-semibold">{{ t('font.export_title') }}</h2>
        <p class="mt-1 text-sm text-gray-600 dark:text-slate-300">{{ t('font.export_desc') }}</p>
        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          <label class="text-sm"><span class="mb-1 block text-gray-600 dark:text-slate-300">{{ t('font.font_family') }}</span><input v-model="exportFamily" class="w-full rounded border border-gray-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900" /></label>
          <label class="text-sm"><span class="mb-1 block text-gray-600 dark:text-slate-300">{{ t('font.font_display') }}</span>
            <select v-model="exportDisplay" class="w-full rounded border border-gray-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900">
              <option>swap</option><option>block</option><option>fallback</option><option>optional</option><option>auto</option>
            </select>
          </label>
          <label class="text-sm"><span class="mb-1 block text-gray-600 dark:text-slate-300">{{ t('font.sample_text') }}</span><input v-model="exportSample" class="w-full rounded border border-gray-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900" /></label>
        </div>
                <p class="mt-3 text-xs text-emerald-700 dark:text-emerald-300">{{ t('font.export_ready') }}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" class="rounded bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-60" :disabled="zipLoading" @click="downloadZipPackage">{{ zipLoading ? '...' : (t('font.download_zip') || 'Download package (ZIP + CSS)') }}</button>
          <a :href="downloadUrl" :download="downloadName" class="rounded border border-gray-300 px-3 py-2 text-sm dark:border-slate-600">{{ t('font.download') }}</a>
          <button type="button" class="rounded border border-gray-300 px-3 py-2 text-sm dark:border-slate-600" @click="copyCss">{{ t('font.copy_css') }}</button>
        </div>
        <p v-if="copyCssMessage" class="mt-2 text-sm text-green-600">{{ copyCssMessage }}</p>
        <p v-if="zipError" class="mt-2 text-sm text-red-600">{{ zipError }}</p>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-gray-300 p-4 dark:border-slate-600">
        <p class="text-sm text-gray-600 dark:text-slate-300">{{ tr('font.preset.save_hint', 'Like this setup? Save the settings (never your font) and reuse them next visit.') }}</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="rounded bg-primary px-3 py-2 text-sm font-semibold text-white" @click="saveCurrentConfig">{{ tr('font.preset.save', 'Save this setup') }}</button>
          <button type="button" class="rounded border border-gray-300 px-3 py-2 text-sm dark:border-slate-600" @click="shareLink">{{ tr('font.preset.share', 'Copy share link') }}</button>
        </div>
        <p v-if="presetMessage" class="w-full text-sm text-green-600">{{ presetMessage }}</p>
      </div>
    </div>
    <div v-if="errorMsg" class="mt-4 text-red-600">{{ t('font.error', { msg: errorMsg }) }}</div>

    <nav class="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-gray-200 pt-4 text-sm">
      <NuxtLinkLocale to="/ttf-to-woff2" class="text-primary underline">{{ t('menu.ttfToWoff2') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/font-subsetter" class="text-primary underline">{{ t('menu.fontSubsetter') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/compress-woff2" class="text-primary underline">{{ t('menu.compressWoff2') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/font-inspector" class="text-primary underline">{{ t('font.tools.inspector') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/font-unicode-checker" class="text-primary underline">{{ t('font.tools.unicodeChecker') }}</NuxtLinkLocale>
    </nav>

    <section class="mt-10 space-y-8">
      <div class="rounded-xl border border-gray-200 bg-gray-50 p-5 dark:border-slate-700 dark:bg-slate-900/60">
        <h2 class="mb-2 text-xl font-semibold dark:text-slate-100">{{ t('font.section.subsetting_title') }}</h2>
        <p class="leading-7 text-gray-700 dark:text-slate-300">{{ t('font.section.subsetting_text') }}</p>
      </div>

      <div class="rounded-xl border border-gray-200 p-5 dark:border-slate-700 dark:bg-slate-900/60">
        <h2 class="mb-3 text-xl font-semibold dark:text-slate-100">{{ t('font.section.steps_title') }}</h2>
        <ol class="list-decimal space-y-2 pl-5 leading-7 text-gray-700 dark:text-slate-300">
          <li>{{ t('font.section.steps_1') }}</li>
          <li>{{ t('font.section.steps_2') }}</li>
          <li>{{ t('font.section.steps_3') }}</li>
          <li>{{ t('font.section.steps_4') }}</li>
        </ol>
      </div>

      <div class="rounded-xl border border-gray-200 p-5 dark:border-slate-700 dark:bg-slate-900/60">
        <h2 class="mb-3 text-xl font-semibold dark:text-slate-100">{{ t('font.section.why_title') }}</h2>
        <p class="leading-7 text-gray-700 dark:text-slate-300">{{ t('font.section.why_text') }}</p>
      </div>

      <div class="rounded-xl border border-gray-200 p-5 dark:border-slate-700">
        <h2 class="text-xl font-semibold mb-3 dark:text-slate-100">{{ t('font.section.faq_title') }}</h2>
        <div class="space-y-5 text-gray-700 dark:text-slate-300">
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-slate-100">{{ t('font.section.faq_1_q') }}</h3>
            <p class="mt-1 leading-7">{{ t('font.section.faq_1_a') }}</p>
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-slate-100">{{ t('font.section.faq_2_q') }}</h3>
            <p class="mt-1 leading-7">{{ t('font.section.faq_2_a') }}</p>
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-slate-100">{{ t('font.section.faq_3_q') }}</h3>
            <p class="mt-1 leading-7">{{ t('font.section.faq_3_a') }}</p>
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-slate-100">{{ t('font.section.faq_4_q') }}</h3>
            <p class="mt-1 leading-7">{{ t('font.section.faq_4_a') }}</p>
          </div>
        </div>
      </div>

      <!-- Related font tools: keeps crawl paths and link equity flowing between
           the pages of the font cluster. -->
      <div class="rounded-xl border border-gray-200 p-5 dark:border-slate-700">
        <h2 class="text-xl font-semibold mb-3 dark:text-slate-100">{{ t('font.section.related_title') }}</h2>
        <p class="mb-4 leading-7 text-gray-700 dark:text-slate-300">{{ t('font.section.related_desc') }}</p>
        <div class="flex flex-wrap gap-3">
          <NuxtLinkLocale to="/ttf-to-woff2" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
            {{ t('menu.ttfToWoff2') }}
          </NuxtLinkLocale>
          <NuxtLinkLocale to="/font-subsetter" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
            {{ t('menu.fontSubsetter') }}
          </NuxtLinkLocale>
          <NuxtLinkLocale to="/compress-woff2" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
            {{ t('menu.compressWoff2') }}
          </NuxtLinkLocale>
          <NuxtLinkLocale to="/font-inspector" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
            {{ t('menu.fontInspector') }}
          </NuxtLinkLocale>
          <NuxtLinkLocale to="/font-unicode-checker" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
            {{ t('menu.fontUnicodeChecker') }}
          </NuxtLinkLocale>
          <NuxtLinkLocale to="/font-css-generator" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
            {{ t('menu.fontCssGenerator') }}
          </NuxtLinkLocale>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { getToolFaq } from '~/data/tool-content'
import {
  FONT_LANGUAGE_PRESETS,
  analyzeSubsetSelection,
  codePointsToText,
  ensureWoff2Support,
  formatCodePoint,
  getFontFormat,
  getMappedCodePoints,
  getRequestedCodePointsFromRanges,
  getRequestedCodePointsFromText,
  parseFontBuffer,
  useSharedFontFile,
  useSharedSubsetText
} from '~/composables/useFontTools'

const { t } = useI18n()
const route = useRoute()

// vue-i18n returns the key itself when a message is missing, so `t(key) || fallback`
// never actually falls back. tr() keeps these pages readable until the keys land.
function tr(key, fallback, params) {
  const value = params ? t(key, params) : t(key)
  return value === key ? fallback : value
}

const { trackStart, trackSuccess, trackError, trackConfigSave, trackConfigReuse, trackOneClick, trackShare } = useToolAnalytics('font-compress')
// Only configuration is persisted (never the font file); the composable loads
// the saved entry on setup, so the restore banner can render on the first paint.
const { preset: savedPreset, save: savePreset } = useLocalToolPresets('font-compress')
const sharedFontFile = useSharedFontFile()
const sharedSubsetText = useSharedSubsetText()

const fontBuffer = ref(null)
const fontName = ref('')
const charInput = ref('')
const textName = ref('')
const downloadUrl = ref('')
const downloadName = ref('compressed.ttf')
const errorMsg = ref('')
const originSize = ref(0)
const compressedSize = ref(0)
const loading = ref(false)
const progress = ref(0)
const outputType = ref('woff2')
const inputMode = ref('text')
const rangeInput = ref('')
const selectedPreset = ref('basic-latin')
const sourceFormat = ref(null)
const sourceCodePoints = ref([])
const originalGlyphCount = ref(0)
const remainingGlyphCount = ref(0)
const rangeError = ref('')
const exportFamily = ref('')
const exportDisplay = ref('swap')
const exportSample = ref('')
const copyCssMessage = ref('')
const zipLoading = ref(false)
const zipError = ref('')
const queryApplied = ref(false)
const sampleLoading = ref(false)
const presetMessage = ref('')
// localStorage is only read on the client; reveal the restore banner after
// mount so SSR output and the hydrated DOM stay identical.
const presetsReady = ref(false)

const fontInputRef = ref(null)
const textInputRef = ref(null)

const pageTitle = computed(() => t('font.title'))
const pageDescription = computed(() => t('font.seo_desc'))
const pageKeywords = computed(() => t('font.seo_keywords'))

useToolSeo({
  title: pageTitle,
  description: pageDescription,
  keywords: pageKeywords,
  featureList: computed(() => pageKeywords.value.split(',').map(item => item.trim()).filter(Boolean)),
  faqItems: computed(() => [
    ...[1, 2, 3, 4].map((index) => ({
      q: t(`font.section.faq_${index}_q`),
      a: t(`font.section.faq_${index}_a`)
    })),
    ...getToolFaq('/font-compress')
  ]),
  dateModified: '2026-11-10',
  schemaProperties: { category: 'Font Tools' }
})

const languagePresets = FONT_LANGUAGE_PRESETS
const outputTypes = [
  { value: 'woff2', label: 'WOFF2', recommended: true },
  { value: 'woff', label: 'WOFF', recommended: false },
  { value: 'ttf', label: 'TTF', recommended: false }
]

// Three intent cards cover the most common jobs. They only set the same
// mode/preset/output state that the query deep links already use.
const intentCards = computed(() => [
  {
    id: 'web-latin',
    icon: '🌐',
    title: tr('font.intent.web_title', 'Web font: Latin + WOFF2'),
    desc: tr('font.intent.web_desc', 'Keep basic Latin glyphs and export the smallest web format.'),
    mode: 'preset',
    preset: 'basic-latin',
    output: 'woff2'
  },
  {
    id: 'chinese-common',
    icon: '🈶',
    title: tr('font.intent.chinese_title', 'Chinese font: common characters'),
    desc: tr('font.intent.chinese_desc', 'Use the Simplified Chinese preset to cover common Han characters before trimming further.'),
    mode: 'preset',
    preset: 'simplified-chinese',
    output: 'woff2'
  },
  {
    id: 'input-only',
    icon: '✂️',
    title: tr('font.intent.text_title', 'Keep only my text'),
    desc: tr('font.intent.text_desc', 'Paste or upload the exact characters your page renders.'),
    mode: 'text',
    output: 'woff2'
  }
])

const savedPresetSummary = computed(() => {
  const config = savedPreset.value?.config
  if (!config) return ''
  const parts = []
  if (config.output) parts.push(String(config.output).toUpperCase())
  if (config.mode === 'preset' && config.preset) {
    parts.push(languagePresets.find(item => item.value === config.preset)?.label || String(config.preset))
  } else if (config.mode === 'range' && config.range) {
    parts.push(String(config.range))
  } else if (config.mode === 'text') {
    parts.push(tr('font.intent.text_short', 'your text'))
  }
  return parts.join(' · ')
})

const requestedCodePoints = computed(() => {
  rangeError.value = ''
  if (inputMode.value === 'text') return getRequestedCodePointsFromText(charInput.value)
  const input = inputMode.value === 'preset'
    ? languagePresets.find(preset => preset.value === selectedPreset.value)?.range || ''
    : rangeInput.value
  const result = getRequestedCodePointsFromRanges(input)
  if (result.error) {
    rangeError.value = result.error
    return []
  }
  return result.codePoints
})

const subsetAnalysis = computed(() => {
  if (!fontBuffer.value) {
    const requested = requestedCodePoints.value
    return { requested, selected: requested, missing: [], coverage: 1 }
  }
  return analyzeSubsetSelection(requestedCodePoints.value, sourceCodePoints.value)
})

const selectedCodePoints = computed(() => subsetAnalysis.value.selected)
const missingCodePoints = computed(() => subsetAnalysis.value.missing)
const coveragePercent = computed(() => Math.round(subsetAnalysis.value.coverage * 1000) / 10)
const missingPreview = computed(() => missingCodePoints.value.slice(0, 60))

const reductionPercentage = computed(() => originSize.value && compressedSize.value
  ? (((originSize.value - compressedSize.value) / originSize.value) * 100).toFixed(1)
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

function revokeDownloadUrl() {
  if (downloadUrl.value) URL.revokeObjectURL(downloadUrl.value)
}

function defaultExportFamily(name) {
  const base = (name || 'subset-font').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '')
  return base || 'SubsetFont'
}

function loadFontFile(file) {
  const format = getFontFormat(file.name)
  sharedFontFile.value = file
  fontName.value = file.name
  fontBuffer.value = null
  sourceCodePoints.value = []
  revokeDownloadUrl()
  downloadUrl.value = ''
  errorMsg.value = ''
  originSize.value = file.size
  compressedSize.value = 0
  originalGlyphCount.value = 0
  remainingGlyphCount.value = 0
  exportFamily.value = defaultExportFamily(file.name)
  exportSample.value = charInput.value.slice(0, 80)
  copyCssMessage.value = ''
  zipError.value = ''
  if (!format) {
    errorMsg.value = 'Choose a TTF, OTF, WOFF, or WOFF2 font file.'
    return
  }

  sourceFormat.value = format
  trackStart({ input_format: format, input_size: file.size })
  file.arrayBuffer().then(async buffer => {
    try {
      const parsed = await parseFontBuffer(buffer, format)
      fontBuffer.value = buffer
      sourceCodePoints.value = getMappedCodePoints(parsed.data.cmap)
      originalGlyphCount.value = parsed.data.maxp?.numGlyphs || parsed.data.glyf.length
      exportFamily.value = parsed.data?.name?.fontFamily || exportFamily.value
    } catch {
      errorMsg.value = 'The selected font could not be read. Check that the file is valid and not password-protected.'
    }
  }).catch(() => {
    errorMsg.value = 'The selected font could not be read.'
  })
}

function applyQueryPreset() {
  if (queryApplied.value) return
  queryApplied.value = true
  const q = route.query
  if (typeof q.output === 'string' && ['ttf', 'woff', 'woff2'].includes(q.output)) outputType.value = q.output
  if (typeof q.mode === 'string' && ['text', 'range', 'preset'].includes(q.mode)) inputMode.value = q.mode
  if (typeof q.preset === 'string' && languagePresets.some(p => p.value === q.preset)) selectedPreset.value = q.preset
  if (typeof q.range === 'string') {
    rangeInput.value = q.range
    if (!q.mode) inputMode.value = 'range'
  }
  if (typeof q.text === 'string') {
    charInput.value = q.text
    inputMode.value = 'text'
  } else if (sharedSubsetText.value) {
    charInput.value = sharedSubsetText.value
    inputMode.value = 'text'
    sharedSubsetText.value = ''
  }
}

onMounted(() => {
  applyQueryPreset()
  presetsReady.value = true
  if (sharedFontFile.value && !fontBuffer.value) loadFontFile(sharedFontFile.value)
})

watch(charInput, (value) => {
  if (!exportSample.value || exportSample.value === value.slice(0, 79)) exportSample.value = value.slice(0, 80)
})

function applyPreset() {
  inputMode.value = 'preset'
}

function focusUploadArea() {
  nextTick(() => {
    const input = fontInputRef.value
    if (!input) return
    input.scrollIntoView({ behavior: 'smooth', block: 'center' })
    input.focus({ preventScroll: true })
  })
}

function showPresetMessage(message) {
  presetMessage.value = message
  setTimeout(() => { if (presetMessage.value === message) presetMessage.value = '' }, 2500)
}

function applyIntentCard(card) {
  inputMode.value = card.mode
  if (card.preset) selectedPreset.value = card.preset
  if (card.range) rangeInput.value = card.range
  outputType.value = card.output
  trackOneClick({ action: 'intent_preset', preset: card.id, output_format: card.output })
  focusUploadArea()
}

function applyPresetConfig(config) {
  if (!config) return
  if (typeof config.output === 'string' && ['ttf', 'woff', 'woff2'].includes(config.output)) outputType.value = config.output
  if (typeof config.mode === 'string' && ['text', 'range', 'preset'].includes(config.mode)) inputMode.value = config.mode
  if (typeof config.preset === 'string' && languagePresets.some(item => item.value === config.preset)) selectedPreset.value = config.preset
  if (typeof config.range === 'string' && config.range) rangeInput.value = config.range
  if (typeof config.text === 'string' && config.text) charInput.value = config.text
}

// Saving is deliberately only offered after a result exists: the visitor gets
// the payoff first, then the option to keep the configuration.
function saveCurrentConfig() {
  if (!downloadUrl.value) return
  // Settings only: never persist the visitor's pasted text or the font itself.
  savePreset({
    output: outputType.value,
    mode: inputMode.value,
    preset: inputMode.value === 'preset' ? selectedPreset.value : '',
    range: inputMode.value === 'range' ? rangeInput.value : ''
  })
  trackConfigSave({ output_format: outputType.value, input_mode: inputMode.value })
  showPresetMessage(tr('font.preset.saved', 'Setup saved for your next visit (settings only, no font data).'))
}

function restorePreset() {
  const config = savedPreset.value?.config
  if (!config) return
  applyPresetConfig(config)
  trackConfigReuse({ output_format: outputType.value, input_mode: inputMode.value })
  // Text is deliberately never saved, so a text-mode setup cannot bring the
  // characters back — say so instead of leaving an empty textarea unexplained.
  showPresetMessage(config.mode === 'text' && !charInput.value
    ? tr('font.preset.text_reset', 'Text is never saved — paste your characters again.')
    : tr('font.preset.restored', 'Last setup restored.'))
  focusUploadArea()
}

async function shareLink() {
  const params = new URLSearchParams()
  params.set('output', outputType.value)
  params.set('mode', inputMode.value)
  if (inputMode.value === 'preset') params.set('preset', selectedPreset.value)
  if (inputMode.value === 'range' && rangeInput.value) params.set('range', rangeInput.value)
  if (inputMode.value === 'text' && charInput.value) params.set('text', charInput.value)
  try {
    await navigator.clipboard.writeText(`${window.location.origin}${route.path}?${params.toString()}`)
    trackShare({ input_mode: inputMode.value, output_format: outputType.value })
    showPresetMessage(tr('font.preset.shared', 'Share link copied.'))
  } catch {
    errorMsg.value = 'Clipboard access is unavailable in this browser.'
  }
}

async function loadSampleFont() {
  sampleLoading.value = true
  errorMsg.value = ''
  try {
    const res = await fetch('/fonts/sample-font.woff2')
    if (!res.ok) throw new Error('sample')
    const blob = await res.blob()
    const file = new File([blob], 'sample-font.woff2', { type: 'font/woff2' })
    loadFontFile(file)
    if (!charInput.value) {
      charInput.value = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
      inputMode.value = 'text'
    }
    copyCssMessage.value = t('font.sample_loaded')
    setTimeout(() => { if (copyCssMessage.value === t('font.sample_loaded')) copyCssMessage.value = '' }, 1500)
  } catch {
    errorMsg.value = 'Could not load the sample font.'
  } finally {
    sampleLoading.value = false
  }
}

async function copyMissingChars() {
  if (!missingCodePoints.value.length) return
  try {
    await navigator.clipboard.writeText(codePointsToText(missingCodePoints.value))
    copyCssMessage.value = t('font.missing_copied')
    setTimeout(() => { if (copyCssMessage.value === t('font.missing_copied')) copyCssMessage.value = '' }, 1500)
  } catch {
    errorMsg.value = 'Clipboard access is unavailable in this browser.'
  }
}

function buildFontFaceCss() {
  const family = (exportFamily.value || defaultExportFamily(fontName.value)).replace(/\\/g, '\\\\').replace(/'/g, "\\'")
  const formatMap = { ttf: 'truetype', otf: 'opentype', woff: 'woff', woff2: 'woff2' }
  const fmt = formatMap[outputType.value] || outputType.value
  return `@font-face {\n  font-family: '${family}';\n  src: url('./fonts/${downloadName.value}') format('${fmt}');\n  font-display: ${exportDisplay.value};\n  font-style: normal;\n  font-weight: 400;\n}\n`
}

async function copyCss() {
  try {
    await navigator.clipboard.writeText(buildFontFaceCss())
    copyCssMessage.value = t('font.css_copied')
    setTimeout(() => { if (copyCssMessage.value === t('font.css_copied')) copyCssMessage.value = '' }, 1500)
  } catch {
    errorMsg.value = 'Clipboard access is unavailable in this browser.'
  }
}

async function downloadZipPackage() {
  if (!downloadUrl.value) return
  zipLoading.value = true
  zipError.value = ''
  try {
    const { default: JSZip } = await import('jszip')
    const fontBlob = await fetch(downloadUrl.value).then(r => r.blob())
    const css = buildFontFaceCss()
    const sample = exportSample.value || charInput.value.slice(0, 80) || 'Sample Text'
    const family = (exportFamily.value || defaultExportFamily(fontName.value)).replace(/[<>&"]/g, '')
    const html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Font Subset Demo</title>\n<link rel="stylesheet" href="./font.css">\n<style>body{font-family:'${family}',sans-serif;padding:24px;line-height:1.6}</style>\n</head>\n<body>\n<h1>${family}</h1>\n<p>${sample.replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))}</p>\n</body>\n</html>`
    const readme = `Generated locally by OnliTools Font Compressor\n\nRequested chars: ${subsetAnalysis.value.requested.length}\nKept chars: ${subsetAnalysis.value.selected.length}\nMissing chars: ${subsetAnalysis.value.missing.length}\nCoverage: ${coveragePercent.value}%\nOriginal size: ${prettySize(originSize.value)}\nSubset size: ${prettySize(compressedSize.value)}\n`
    const zip = new JSZip()
    const root = zip.folder('font-subset')
    root?.folder('fonts')?.file(downloadName.value, fontBlob)
    root?.file('font.css', css)
    root?.file('demo.html', html)
    root?.file('README.txt', readme)
    const blob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${defaultExportFamily(fontName.value)}-subset.zip`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    zipError.value = t('font.zip_failed')
  } finally {
    zipLoading.value = false
  }
}

function onTextFileChange(e) {
  const file = e.target.files[0]
  if (!file) return
  textName.value = file.name
  const reader = new FileReader()
  reader.onload = function(evt) {
    // 合并后去重排序
    charInput.value += evt.target.result
  }
  reader.readAsText(file)
}

function clearFontFile() {
  sharedFontFile.value = null
  fontBuffer.value = null
  fontName.value = ''
  sourceFormat.value = null
  sourceCodePoints.value = []
  originalGlyphCount.value = 0
  remainingGlyphCount.value = 0
  originSize.value = 0
  compressedSize.value = 0
  revokeDownloadUrl()
  downloadUrl.value = ''
  errorMsg.value = ''
  copyCssMessage.value = ''
  zipError.value = ''
  if (fontInputRef.value) fontInputRef.value.value = ''
}

function clearTextFile() {
  textName.value = ''
  if (textInputRef.value) textInputRef.value.value = ''
}

function clearAll() {
  clearFontFile()
  clearTextFile()
  charInput.value = ''
  rangeInput.value = ''
  selectedPreset.value = 'basic-latin'
  inputMode.value = 'text'
  outputType.value = 'woff2'
  errorMsg.value = ''
  compressedSize.value = 0
  rangeError.value = ''
  presetMessage.value = ''
}

async function extractFont() {
  errorMsg.value = ''
  downloadUrl.value = ''
  compressedSize.value = 0
  loading.value = true
  progress.value = 10
  try {
    progress.value = 25
    if (outputType.value === 'woff2') await ensureWoff2Support()
    const { Font } = await import('fonteditor-core')
    const font = Font.create(fontBuffer.value, {
      type: sourceFormat.value,
      subset: selectedCodePoints.value,
      hinting: true,
      compound2simple: true,
      combinePath: false
    })
    progress.value = 65
    remainingGlyphCount.value = font.get().glyf.length
    const buffer = font.write({ type: outputType.value, hinting: true })
    const mime = outputType.value === 'ttf' ? 'font/ttf' : `font/${outputType.value}`
    const ext = `.${outputType.value}`
    const blob = new Blob([buffer], { type: mime })
    downloadName.value = 'compressed-' + fontName.value.replace(/\.\w+$/, ext)
    downloadUrl.value = URL.createObjectURL(blob)
    compressedSize.value = blob.size
    progress.value = 100
    trackSuccess({
      input_format: sourceFormat.value,
      output_format: outputType.value,
      input_size: originSize.value,
      output_size: blob.size,
      glyphs_before: originalGlyphCount.value,
      glyphs_after: remainingGlyphCount.value
    })
  } catch (e) {
    trackError({ reason: 'subset_failed' })
    errorMsg.value = 'Font subsetting failed. The font may use unsupported tables or contain invalid data.'
  } finally {
    setTimeout(() => { loading.value = false }, 300)
  }
}

</script>

<style scoped>
.recommended-badge { color: #047857; }
:deep(.el-radio-button.is-active .recommended-badge) {
  color: #ecfdf5;
  background: rgba(255, 255, 255, 0.18);
  padding: 0 0.25rem;
  border-radius: 9999px;
}
</style>