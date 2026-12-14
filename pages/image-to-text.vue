<template>
  <div class="mx-auto max-w-3xl py-10">
    <header class="mb-6">
      <p class="kicker">{{ t('ocr.badge') }}</p>
      <h1 class="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl dark:text-white">{{ t('ocr.title') }}</h1>
      <p class="mt-2 text-base leading-7 text-slate-600 dark:text-slate-300">{{ t('ocr.lead') }}</p>
    </header>

    <ImageOcrTool />

    <section class="mt-14 border-t border-gray-200 pt-8 dark:border-slate-700">
      <h2 class="mb-6 text-xl font-bold">{{ t('ocr.faqTitle') }}</h2>
      <div class="space-y-6">
        <div v-for="index in 4" :key="index">
          <h3 class="mb-2 font-semibold">{{ t(`ocr.q${index}`) }}</h3>
          <p class="leading-7 text-gray-600">{{ t(`ocr.a${index}`) }}</p>
        </div>
      </div>
    </section>

    <section class="mt-12">
      <h2 class="mb-4 text-xl font-bold">{{ t('ocr.related') }}</h2>
      <div class="flex flex-wrap gap-3">
        <NuxtLinkLocale to="/image-to-base64" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('imageTools.base64.toTitle') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale to="/image-color-picker" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('imageTools.colorPicker.title') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale to="/heic-to-jpg" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('imageTools.heic.title') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale to="/text-dedup" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('textDedup.title') }}
        </NuxtLinkLocale>
      </div>
    </section>
  </div>
</template>

<script setup>
// New intent space: "image to text" / OCR. Measured before building
// (docs/demand-mining-new-spaces-2026-12-13.md): ~10.5x the demand of
// "compress image", and the top 10 SERP results are small sites that all
// upload the image. Recognition runs with Tesseract WASM served from /ocr/,
// so the picture never leaves the browser.
import { computed } from 'vue'
import { getToolFaq } from '~/data/tool-content'

const { t } = useI18n()

const pageKeywords = computed(() => t('ocr.seoKeywords'))

useToolSeo({
  title: computed(() => t('ocr.seoTitle')),
  description: computed(() => t('ocr.seoDescription')),
  keywords: pageKeywords,
  featureList: computed(() => pageKeywords.value.split(',').map(item => item.trim()).filter(Boolean)),
  faqItems: computed(() => [
    ...[1, 2, 3, 4].map(index => ({
      q: t(`ocr.q${index}`),
      a: t(`ocr.a${index}`)
    })),
    ...getToolFaq('/image-to-text')
  ]),
  dateModified: '2026-12-13',
  schemaProperties: { category: 'Image Tools' }
})
</script>
