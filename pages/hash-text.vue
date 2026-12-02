<template>
  <div class="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
    <header class="mb-6 reveal" style="--rd: 40ms">
      <p class="kicker">{{ $t('hashTool.category') || 'Text tools' }}</p>
      <h1 class="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl dark:text-white">
        {{ $t('hashTool.title') }}
      </h1>
      <p class="mt-2 max-w-2xl text-base leading-6 text-slate-600 dark:text-slate-300">
        {{ $t('hashTool.description') }}
      </p>
    </header>

    <!-- Search demand is mostly "hash to text / SHA1 to text", which is
         impossible: hashing is one-way. Say so up front and route visitors to
         the tasks they can actually complete here. -->
    <div class="reveal mb-6 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 shadow-sm dark:border-amber-500/30 dark:bg-amber-500/10 sm:p-5" style="--rd: 100ms">
      <div class="flex gap-3">
        <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </span>
        <div class="min-w-0">
          <h2 class="font-display text-base font-bold text-amber-900 dark:text-amber-200">
            {{ tr('hashTool.irreversibleTitle', 'Hashes are one-way — they cannot be converted back to text') }}
          </h2>
          <p class="mt-1 text-sm leading-6 text-amber-800 dark:text-amber-100/90">
            {{ tr('hashTool.irreversible', 'MD5, SHA-1 and SHA-256 are one-way fingerprints. No “hash to text” tool can recover the original input — not even this one. What you can do here: verify a value by comparing two hashes, or generate checksums for text and files.') }}
          </p>
          <div class="mt-3 flex flex-wrap gap-2">
            <button class="btn-secondary" type="button" @click="setMode('compare')">
              {{ tr('hashTool.compareAction', 'Compare two hashes') }}
            </button>
            <button class="btn-secondary" type="button" @click="setMode('file')">
              {{ tr('hashTool.verifyFileAction', 'Hash a file to verify integrity') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <section class="reveal overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900" style="--rd: 160ms">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:px-5">
        <div class="flex items-center gap-2">
          <span class="flex h-2.5 w-2.5 rounded-full bg-primary" />
          <span class="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Workspace</span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button class="btn-secondary" type="button" :disabled="!hasAnyHash" @click="copyAll">
            {{ tr('hashTool.copyAll', 'Copy all') }}
          </button>
          <button class="btn-secondary" type="button" @click="clearAll">
            {{ $t('common.clear') || 'Clear' }}
          </button>
        </div>
      </div>

      <div class="space-y-6 p-4 sm:p-6">
        <div class="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-sm dark:border-slate-700 dark:bg-slate-800">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            class="rounded-lg px-4 py-1.5 font-medium transition"
            :class="mode === tab.key ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'"
            @click="setMode(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>

        <div v-if="mode === 'text'">
          <label class="mb-2 block text-sm font-medium text-slate-700 dark:text-white">{{ $t('hashTool.inputLabel') }}</label>
          <textarea
            v-model="textToHash"
            class="h-36 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            :placeholder="$t('hashTool.placeholder')"
            @input="generateHashes"
          />
        </div>

        <div v-else-if="mode === 'file'">
          <label class="mb-2 block text-sm font-medium text-slate-700 dark:text-white">{{ $t('hashTool.fileLabel') }}</label>
          <input
            ref="fileInput"
            type="file"
            class="block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            @change="onFileChange"
          />
          <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">{{ $t('hashTool.fileHint') }}</p>
          <p v-if="fileName" class="mt-1 text-xs font-medium text-green-600">{{ fileName }} · {{ prettySize(fileSize) }}</p>
        </div>

        <div v-else class="space-y-4">
          <p class="text-sm leading-6 text-slate-600 dark:text-slate-300">
            {{ tr('hashTool.compareIntro', 'Paste the expected hash and the hash you got. Both values are compared locally, and letter case is ignored.') }}
          </p>
          <div>
            <label for="hash-a" class="mb-2 block text-sm font-medium text-slate-700 dark:text-white">{{ tr('hashTool.compareALabel', 'Hash A (expected)') }}</label>
            <input
              id="hash-a"
              v-model="compareA"
              type="text"
              spellcheck="false"
              autocomplete="off"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              :placeholder="tr('hashTool.comparePlaceholder', 'Paste an MD5 / SHA-1 / SHA-256 hash…')"
            />
          </div>
          <div>
            <label for="hash-b" class="mb-2 block text-sm font-medium text-slate-700 dark:text-white">{{ tr('hashTool.compareBLabel', 'Hash B (actual)') }}</label>
            <input
              id="hash-b"
              v-model="compareB"
              type="text"
              spellcheck="false"
              autocomplete="off"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              :placeholder="tr('hashTool.comparePlaceholder', 'Paste an MD5 / SHA-1 / SHA-256 hash…')"
            />
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button class="btn-primary" type="button" @click="compareHashes">{{ tr('hashTool.compare', 'Compare') }}</button>
            <button class="btn-secondary" type="button" @click="clearCompare">{{ $t('common.clear') || 'Clear' }}</button>
            <p
              v-if="compareResult"
              class="rounded-xl border px-4 py-2.5 text-sm font-semibold"
              :class="compareResult.match
                ? 'border-green-300 bg-green-50 text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300'
                : 'border-red-300 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300'"
              role="status"
            >
              {{ compareResult.text }}
            </p>
          </div>
        </div>

        <div v-if="mode !== 'compare'">
          <label class="mb-2 block text-sm font-medium text-slate-700 dark:text-white">{{ $t('hashTool.encoding') }}</label>
          <div class="relative w-full max-w-xs">
            <select
              v-model="encoding"
              class="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-9 text-sm text-slate-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              @change="onEncodingChange"
            >
              <option value="hex">{{ $t('hashTool.hex') }}</option>
              <option value="base64">Base64</option>
            </select>
            <svg class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </div>
          <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {{ tr('hashTool.encodingPrivacy', 'Only this encoding preference is saved in your browser — never your text or files.') }}
          </p>
        </div>

        <div v-if="mode !== 'compare'" class="space-y-3">
          <div v-for="(hash, algorithm) in hashes" :key="algorithm" class="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div class="w-28 shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{{ algorithm }}</div>
            <div class="relative flex-1">
              <input
                type="text"
                :value="hash"
                readonly
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 pr-11 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="button"
                class="group absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                :title="$t('hashTool.copyTitle')"
                @click="copyHash(hash)"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="reveal mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6" style="--rd: 240ms">
      <h2 class="mb-4 font-display text-xl font-bold tracking-tight dark:text-white">{{ tr('hashTool.faqTitle', 'Frequently asked questions') }}</h2>
      <div class="space-y-5">
        <div v-for="(item, index) in faqItems" :key="index">
          <h3 class="font-semibold text-slate-900 dark:text-slate-100">{{ item.q }}</h3>
          <p class="mt-1 leading-7 text-slate-600 dark:text-slate-300">{{ item.a }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import CryptoJS from 'crypto-js'
import { ElMessage } from 'element-plus'

const { t, te } = useI18n()
// vue-i18n returns the key itself for missing messages; check first so new copy
// can ship in English until the locale keys are added.
const tr = (key, fallback) => (te(key) ? t(key) : fallback)

const { trackSuccess, trackOneClick, trackConfigSave, trackConfigReuse } = useToolAnalytics('hash-text')
const { load, save } = useLocalToolPresets('hash-text')

const FAQ_FALLBACKS = [
  {
    q: 'Can I convert an MD5 or SHA-1 hash back to text?',
    a: 'No. Hashing is a one-way function: the original text is not stored inside the digest, and brute-force guessing is the only path back (which is infeasible for real passwords). Any site promising “MD5 to text” is either using a lookup table of common inputs or is not doing what it claims.'
  },
  {
    q: 'What can I do with a hash then?',
    a: 'Generate a checksum for text or a file, verify that a download was not corrupted, compare the hash you received with the expected value, or detect duplicate files. Use the Compare tab to check two hashes, ignoring upper/lower case.'
  },
  {
    q: 'Is my text or file uploaded?',
    a: 'No. Every digest is calculated locally in your browser. This page only remembers your digest encoding preference (hex or Base64) on this device — never the text or files you hash.'
  }
]
const faqItems = computed(() => FAQ_FALLBACKS.map((item, index) => ({
  q: tr(`hashTool.faq${index + 1}_q`, item.q),
  a: tr(`hashTool.faq${index + 1}_a`, item.a)
})))

useToolSeo({
  title: () => t('hashTool.seoTitle'),
  description: () => t('hashTool.description'),
  featureList: computed(() => [
    'Generate MD5, SHA-1, SHA-224, SHA-256, SHA-384 and SHA-512 hashes for text or a file',
    'Switch between hexadecimal and Base64 digest output',
    'Compare two hashes (case-insensitive) to verify integrity',
    'Copy one digest or all digests at once',
    'Runs locally in the browser — no upload, no sign-up',
    'Clear explanation of why hashes cannot be reversed'
  ]),
  faqItems,
  applicationCategory: 'DeveloperApplication',
  dateModified: '2026-12-02'
})
const mode = ref('text')
const textToHash = ref('')
const encoding = ref('hex')
const fileName = ref('')
const fileSize = ref(0)
const fileInput = ref(null)
// WordArray of the loaded file, kept so switching hex/base64 can recompute the
// digests without re-reading the file.
const fileWordArray = ref(null)

const compareA = ref('')
const compareB = ref('')
const compareResult = ref(null)

const tabs = computed(() => [
  { key: 'text', label: t('hashTool.textTab') },
  { key: 'file', label: t('hashTool.fileTab') },
  { key: 'compare', label: tr('hashTool.compareTab', 'Compare') }
])

const hashes = reactive({
  MD5: '',
  SHA1: '',
  SHA256: '',
  SHA224: '',
  SHA512: '',
  SHA384: '',
})

const hasAnyHash = computed(() => Object.values(hashes).some(Boolean))

const clearHashes = () => {
  Object.keys(hashes).forEach((algorithm) => {
    hashes[algorithm] = ''
  })
}

const applyHashes = (wordArray) => {
  hashes.MD5 = CryptoJS.MD5(wordArray).toString(CryptoJS[encoding.value])
  hashes.SHA1 = CryptoJS.SHA1(wordArray).toString(CryptoJS[encoding.value])
  hashes.SHA256 = CryptoJS.SHA256(wordArray).toString(CryptoJS[encoding.value])
  hashes.SHA224 = CryptoJS.SHA224(wordArray).toString(CryptoJS[encoding.value])
  hashes.SHA512 = CryptoJS.SHA512(wordArray).toString(CryptoJS[encoding.value])
  hashes.SHA384 = CryptoJS.SHA384(wordArray).toString(CryptoJS[encoding.value])
}

const generateHashes = () => {
  if (mode.value === 'file') {
    if (fileWordArray.value) applyHashes(fileWordArray.value)
    else clearHashes()
    return
  }

  if (mode.value === 'compare') return

  if (!textToHash.value) {
    clearHashes()
    return
  }

  applyHashes(textToHash.value)
}

const setMode = (next) => {
  mode.value = next
  if (next !== 'compare') generateHashes()
}

const onFileChange = (event) => {
  const file = event.target.files && event.target.files[0]
  if (!file) {
    fileName.value = ''
    fileSize.value = 0
    fileWordArray.value = null
    clearHashes()
    return
  }

  fileName.value = file.name
  fileSize.value = file.size
  file.arrayBuffer()
    .then((buffer) => {
      fileWordArray.value = CryptoJS.lib.WordArray.create(buffer)
      generateHashes()
    })
    .catch((err) => {
      console.error('Could not read file: ', err)
      ElMessage.error(t('hashTool.fileError') || 'Could not read the file')
    })
}

const prettySize = (size) => {
  if (!size) return '0 B'
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB'
  return (size / 1024 / 1024).toFixed(2) + ' MB'
}

const copyHash = async (hash) => {
  if (!hash) return
  try {
    await navigator.clipboard.writeText(hash)
    ElMessage.success(t('hashTool.copied') || 'Copied')
    trackSuccess({
      action: 'copy_hash',
      mode: mode.value,
      encoding: encoding.value,
      input_size: mode.value === 'file' ? fileSize.value : textToHash.value.length
    })
  } catch (err) {
    console.error('Could not copy text: ', err)
    ElMessage.error(t('common.copyFailed') || 'Copy failed')
  }
}

const copyAll = async () => {
  if (!hasAnyHash.value) return
  const payload = Object.entries(hashes)
    .filter(([, hash]) => hash)
    .map(([algorithm, hash]) => `${algorithm}: ${hash}`)
    .join('\n')

  try {
    await navigator.clipboard.writeText(payload)
    ElMessage.success(tr('hashTool.copiedAll', 'Copied all hashes'))
    trackOneClick({ action: 'copy_all', mode: mode.value, encoding: encoding.value })
    trackSuccess({
      action: 'copy_all',
      mode: mode.value,
      encoding: encoding.value,
      input_size: mode.value === 'file' ? fileSize.value : textToHash.value.length
    })
  } catch (err) {
    console.error('Could not copy all hashes: ', err)
    ElMessage.error(t('common.copyFailed') || 'Copy failed')
  }
}

const compareHashes = () => {
  const a = compareA.value.trim().toLowerCase()
  const b = compareB.value.trim().toLowerCase()

  if (!a || !b) {
    compareResult.value = null
    ElMessage.warning(tr('hashTool.compareEmpty', 'Paste both hashes to compare them.'))
    return
  }

  const match = a === b
  compareResult.value = {
    match,
    text: match
      ? tr('hashTool.compareMatch', 'Match — both hashes are identical.')
      : tr('hashTool.compareNoMatch', 'No match — the two hashes are different.')
  }

  trackOneClick({ action: 'compare', mode: 'compare', match })
  trackSuccess({ action: 'compare', match, length: a.length })
}

const clearCompare = () => {
  compareA.value = ''
  compareB.value = ''
  compareResult.value = null
}

const clearAll = () => {
  textToHash.value = ''
  fileName.value = ''
  fileSize.value = 0
  fileWordArray.value = null
  if (fileInput.value) fileInput.value.value = ''
  clearHashes()
  clearCompare()
}

const onEncodingChange = () => {
  // Configuration only: the encoding preference is safe to persist locally.
  save({ encoding: encoding.value })
  trackConfigSave({ encoding: encoding.value })
  generateHashes()
}

onMounted(() => {
  const saved = load()
  const savedEncoding = saved?.config?.encoding
  if (savedEncoding === 'hex' || savedEncoding === 'base64') {
    encoding.value = savedEncoding
    trackConfigReuse({ encoding: savedEncoding })
  }
  generateHashes()
})
</script>
