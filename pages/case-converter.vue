<template>
  <div class="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
    <header class="mb-6 reveal" style="--rd: 40ms">
      <p class="kicker">{{ $t('home.categories.text') || 'Text tools' }}</p>
      <h1 class="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl dark:text-white">
        {{ tr('caseTool.intentTitle', 'Uppercase to Lowercase Converter') }}
      </h1>
      <p class="mt-2 max-w-2xl text-base leading-6 text-slate-600 dark:text-slate-300">
        {{ $t('caseTool.description') || 'Convert text between uppercase, lowercase, title case, sentence case, camelCase, snake_case, and kebab-case in one tool.' }}
      </p>
    </header>

    <section class="reveal overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900" style="--rd: 160ms">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:px-5">
        <div class="flex items-center gap-2">
          <span class="flex h-2.5 w-2.5 rounded-full bg-primary" />
          <span class="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{{ $t('caseTool.category') || 'Converter' }}</span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button class="btn-secondary" type="button" @click="copyResult">{{ $t('caseTool.copy') || $t('common.copy') }}</button>
          <button class="btn-secondary" type="button" @click="clearAll">{{ $t('common.clear') || 'Clear' }}</button>
        </div>
      </div>

      <div class="space-y-5 p-4 sm:p-6">
        <div class="flex flex-wrap items-center gap-2">
          <button class="btn-primary" type="button" @click="pasteConvert">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
            </svg>
            {{ tr('caseTool.pasteConvert', 'Paste & Convert') }}
          </button>
          <button class="btn-secondary" type="button" @click="reverseCase">
            <span aria-hidden="true">⇄</span>
            {{ tr('caseTool.reverse', 'Reverse case') }}
          </button>
          <span class="text-xs text-slate-500 dark:text-slate-400">{{ tr('caseTool.liveHint', 'Converts as you type — everything stays in your browser.') }}</span>
        </div>

        <div>
          <label for="case-input" class="mb-2 block text-sm font-medium text-slate-700 dark:text-white">{{ tr('caseTool.inputLabel', 'Input text') }}</label>
          <textarea
            id="case-input"
            v-model="inputText"
            class="h-40 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            :placeholder="$t('caseTool.placeholder') || 'Paste or type text here...'"
          />
        </div>

        <div>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="action in primaryActions"
              :key="action.key"
              :class="modeButtonClass(action.key)"
              type="button"
              @click="apply(action.key)"
            >{{ action.label }}</button>
          </div>

          <div class="mt-2 flex flex-wrap items-center gap-2">
            <button
              class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              type="button"
              :aria-expanded="showMoreModes"
              @click="showMoreModes = !showMoreModes"
            >
              {{ showMoreModes ? tr('caseTool.fewerModes', 'Fewer modes') : tr('caseTool.moreModes', 'More modes') }}
              <svg class="h-3.5 w-3.5 transition" :class="showMoreModes ? 'rotate-180' : ''" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
            <button
              v-if="outputText"
              class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-300"
              type="button"
              @click="savePreset"
            >
              {{ tr('caseTool.savePreset', 'Save current mode') }}
            </button>
          </div>

          <div v-if="showMoreModes" class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="action in extraActions"
              :key="action.key"
              :class="modeButtonClass(action.key)"
              type="button"
              @click="apply(action.key)"
            >{{ action.label }}</button>
          </div>
        </div>

        <div>
          <label for="case-output" class="mb-2 block text-sm font-medium text-slate-700 dark:text-white">{{ tr('caseTool.outputLabel', 'Converted text') }}</label>
          <textarea
            id="case-output"
            :value="outputText"
            readonly
            class="h-40 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            :placeholder="$t('caseTool.outputPlaceholder') || 'Converted text will appear here...'"
          />
          <div v-if="showTitleSuggestion" class="mt-2 flex flex-wrap items-center gap-2">
            <span class="text-xs text-slate-500 dark:text-slate-400">{{ tr('caseTool.tryTitleHint', 'Need title case instead?') }}</span>
            <button
              class="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition hover:bg-primary/15"
              type="button"
              @click="applySuggestion('title')"
            >{{ tr('caseTool.tryTitle', 'Try Title Case') }}</button>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ: matches the queries this page ranks for (to uppercase, uppercase
         to lowercase online, ...) and feeds the FAQPage schema. -->
    <section class="reveal mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6" style="--rd: 240ms">
      <h2 class="mb-4 font-display text-xl font-bold tracking-tight dark:text-white">{{ $t('caseTool.faqTitle') }}</h2>
      <div class="space-y-5">
        <div v-for="n in 4" :key="n">
          <h3 class="font-semibold text-slate-900 dark:text-slate-100">{{ $t(`caseTool.faq${n}_q`) }}</h3>
          <p class="mt-1 leading-7 text-slate-600 dark:text-slate-300">{{ $t(`caseTool.faq${n}_a`) }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
// `/uppercase` is a permanent 301 to this page via `routeRules` in nuxt.config.
// Do not re-add page aliases: an aliased path renders with a self-canonical
// URL, which Google treats as a duplicate page instead of a redirect.

import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getToolFaq } from '~/data/tool-content'

const { t, te } = useI18n()
const route = useRoute()
const { trackSuccess, trackOneClick, trackConfigSave, trackConfigReuse } = useToolAnalytics('case-converter')
const { load, save } = useLocalToolPresets('case-converter')

// `$t('missing.key')` returns the key itself in vue-i18n, so check the key
// exists before falling back. New copy ships in English until keys are added.
const tr = (key, fallback) => (te(key) ? t(key) : fallback)

const faqItems = computed(() => [
  ...[1, 2, 3, 4].map((n) => ({
    q: t(`caseTool.faq${n}_q`),
    a: t(`caseTool.faq${n}_a`)
  })),
  ...getToolFaq('/case-converter')
])

useToolSeo({
  title: computed(() => t('caseTool.title') || 'Text Case Converter'),
  description: computed(() => t('caseTool.description') || 'Convert text between uppercase, lowercase, title case, sentence case, camelCase, snake_case, kebab-case, and other case styles in one tool.'),
  keywords: computed(() => 'text case converter, case converter, uppercase converter, lowercase converter, title case, sentence case, camelCase, snake_case, kebab-case, online text tools'),
  featureList: computed(() => [
    'Convert uppercase to lowercase, lowercase to UPPERCASE, Title Case, Sentence case, camelCase, snake_case and kebab-case',
    'Live conversion while you type',
    'Paste, convert and copy back to the clipboard in one click',
    'One-click copy of the converted result',
    'Runs locally in the browser — no upload, no sign-up'
  ]),
  faqItems,
  type: 'WebApplication',
  applicationCategory: 'UtilitiesApplication',
  dateModified: '2026-12-02'
})

const ACTION_META = {
  uppercase: { labelKey: 'caseTool.uppercase', fallback: 'UPPERCASE' },
  lowercase: { labelKey: 'caseTool.lowercase', fallback: 'lowercase' },
  title: { labelKey: 'caseTool.titleCase', fallback: 'Title Case' },
  camel: { labelKey: 'caseTool.camelCase', fallback: 'camelCase' },
  snake: { labelKey: 'caseTool.snakeCase', fallback: 'snake_case' },
  kebab: { labelKey: 'caseTool.kebabCase', fallback: 'kebab-case' },
  capitalize: { labelKey: 'caseTool.capitalize', fallback: 'Capitalize Words' },
  sentence: { labelKey: 'caseTool.sentenceCase', fallback: 'Sentence case' },
  alternating: { labelKey: 'caseTool.alternating', fallback: 'aLtErNaTiNg' },
  inverse: { labelKey: 'caseTool.inverse', fallback: 'InVeRsE' },
  pascal: { labelKey: 'caseTool.pascalCase', fallback: 'PascalCase' }
}
const PRIMARY_KEYS = ['uppercase', 'lowercase', 'title', 'camel', 'snake', 'kebab']
const EXTRA_KEYS = ['capitalize', 'sentence', 'alternating', 'inverse', 'pascal']
const ACTION_KEYS = Object.keys(ACTION_META)
const toAction = (key) => ({ key, label: tr(ACTION_META[key].labelKey, ACTION_META[key].fallback) })

const primaryActions = computed(() => PRIMARY_KEYS.map(toAction))
const extraActions = computed(() => EXTRA_KEYS.map(toAction))

const convert = (text, type) => {
  switch (type) {
    case 'uppercase':
      return text.toUpperCase()
    case 'lowercase':
      return text.toLowerCase()
    case 'capitalize':
      return text.replace(/\b\w/g, (char) => char.toUpperCase())
    case 'title':
      return text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
    case 'sentence':
      return text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (char) => char.toUpperCase())
    case 'alternating':
      return text.split('').map((char, i) => (i % 2 === 0 ? char.toLowerCase() : char.toUpperCase())).join('')
    case 'inverse':
      return text.split('').map((char) => (char === char.toUpperCase() && char !== char.toLowerCase()) ? char.toLowerCase() : (char === char.toLowerCase() && char !== char.toUpperCase()) ? char.toUpperCase() : char).join('')
    case 'camel':
      return text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => index === 0 ? word.toLowerCase() : word.toUpperCase()).replace(/\s+/g, '')
    case 'pascal':
      return text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => word.toUpperCase()).replace(/\s+/g, '')
    case 'snake':
      return text.replace(/([a-z])([A-Z])/g, '$1_$2').replace(/[\s-]+/g, '_').toLowerCase()
    case 'kebab':
      return text.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase()
    default:
      return text
  }
}

// `?case=lowercase` keeps ad/CTA intent continuous, but only known modes are
// accepted so the query string cannot force arbitrary transform values.
const queryCase = computed(() => {
  const raw = route.query.case
  const value = Array.isArray(raw) ? raw[0] : raw
  return typeof value === 'string' && ACTION_KEYS.includes(value) ? value : ''
})

// Default to lowercase: the page's main query is "upper case to lower case".
const transformType = ref(queryCase.value || 'lowercase')
const inputText = ref('HELLO WORLD')
const showMoreModes = ref(false)
const copiedRecently = ref(false)

const outputText = computed(() => convert(inputText.value, transformType.value))
const showTitleSuggestion = computed(() => copiedRecently.value && transformType.value !== 'title')

const modeButtonClass = (key) => transformType.value === key
  ? 'btn-secondary border-primary bg-primary/10 text-primary'
  : 'btn-secondary'

const apply = (type) => {
  transformType.value = type
  copiedRecently.value = false
}

const reverseCase = () => {
  transformType.value = transformType.value === 'uppercase' ? 'lowercase' : 'uppercase'
  copiedRecently.value = false
  trackOneClick({ action: 'reverse', mode: transformType.value })
}

const pasteConvert = async () => {
  let text
  try {
    text = await navigator.clipboard.readText()
  } catch (err) {
    console.error('Clipboard read failed', err)
    ElMessage.error(tr('caseTool.pasteUnavailable', 'Could not read the clipboard. Paste the text manually instead.'))
    return
  }

  if (!text) {
    ElMessage.warning(tr('caseTool.clipboardEmpty', 'Your clipboard is empty.'))
    return
  }

  inputText.value = text
  const converted = convert(text, transformType.value)
  copiedRecently.value = true

  try {
    await navigator.clipboard.writeText(converted)
    ElMessage.success(tr('caseTool.pasteConverted', 'Pasted, converted and copied back to your clipboard.'))
  } catch (err) {
    console.error('Clipboard write failed', err)
    ElMessage.warning(tr('caseTool.pasteConvertedNoCopy', 'Converted. Copy the result manually — the clipboard could not be updated.'))
  }

  trackOneClick({ mode: transformType.value, action: 'paste_convert' })
  trackSuccess({ mode: transformType.value, length: converted.length })
}

const copyResult = async () => {
  if (!outputText.value) return
  try {
    await navigator.clipboard.writeText(outputText.value)
    copiedRecently.value = true
    ElMessage.success(t('caseTool.copied') || t('common.copySuccess') || 'Copied successfully')
    trackSuccess({ action: 'copy', mode: transformType.value, length: outputText.value.length })
  } catch (err) {
    console.error('Copy failed', err)
    ElMessage.error(t('caseTool.copyError') || t('common.copyFailed') || 'Copy failed')
  }
}

const applySuggestion = (type) => {
  transformType.value = type
  copiedRecently.value = false
  trackOneClick({ action: 'copy_suggestion', mode: type })
}

const savePreset = () => {
  if (!outputText.value) return
  save({ mode: transformType.value })
  trackConfigSave({ mode: transformType.value })
  ElMessage.success(tr('caseTool.presetSaved', 'Mode saved — it will be used next time you open this page.'))
}

const clearAll = () => {
  inputText.value = ''
  copiedRecently.value = false
}

onMounted(() => {
  // A `?case=` link always wins over the locally saved preference.
  if (queryCase.value) return
  const saved = load()
  const mode = saved?.config?.mode
  if (typeof mode === 'string' && ACTION_KEYS.includes(mode)) {
    transformType.value = mode
    trackConfigReuse({ mode })
  }
})
</script>
