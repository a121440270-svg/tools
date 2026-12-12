<template>
  <div class="max-w-3xl mx-auto py-10">
    <h1 class="text-3xl font-bold mb-4">{{ t('fontConvert.title') }}</h1>
    <p class="mb-4 text-gray-600 text-base leading-7">{{ t('fontConvert.lead') }}</p>
    <FontConverter namespace="fontConvert" page="ttf-to-woff2" initial-output="woff2" />

    <section class="mt-14 border-t border-gray-200 pt-8 dark:border-slate-700">
      <h2 class="text-xl font-bold mb-6">{{ t('fontConvert.faqTitle') }}</h2>
      <div class="space-y-6">
        <div v-for="index in 4" :key="index">
          <h3 class="font-semibold mb-2">{{ t(`fontConvert.q${index}`) }}</h3>
          <p class="text-gray-600 leading-7">{{ t(`fontConvert.a${index}`) }}</p>
        </div>
      </div>
    </section>

    <section class="mt-12">
      <h2 class="text-xl font-bold mb-4">{{ t('fontConvert.related') }}</h2>
      <div class="flex flex-wrap gap-3">
        <NuxtLinkLocale to="/woff2-to-ttf" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('fontToTtf.title') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale to="/font-compress" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('menu.ttf') }}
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
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getToolFaq } from '~/data/tool-content'

const { t } = useI18n()

const pageKeywords = computed(() => t('fontConvert.seoKeywords'))

useToolSeo({
  title: computed(() => t('fontConvert.seoTitle')),
  description: computed(() => t('fontConvert.seoDescription')),
  keywords: pageKeywords,
  featureList: computed(() => pageKeywords.value.split(',').map(item => item.trim()).filter(Boolean)),
  faqItems: computed(() => [
    ...[1, 2, 3, 4].map(index => ({
      q: t(`fontConvert.q${index}`),
      a: t(`fontConvert.a${index}`)
    })),
    ...getToolFaq('/ttf-to-woff2')
  ]),
  dateModified: '2026-12-12',
  schemaProperties: { category: 'Font Tools' }
})
</script>
