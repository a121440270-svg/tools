<template>
  <div class="mx-auto max-w-3xl py-10">
    <header class="mb-6">
      <p class="kicker">{{ t('dateCalc.badge') }}</p>
      <h1 class="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl dark:text-white">{{ t('dateCalc.title') }}</h1>
      <p class="mt-2 text-base leading-7 text-slate-600 dark:text-slate-300">{{ t('dateCalc.lead') }}</p>
    </header>

    <DateCalculator />

    <section class="mt-14 border-t border-gray-200 pt-8 dark:border-slate-700">
      <h2 class="mb-6 text-xl font-bold">{{ t('dateCalc.faqTitle') }}</h2>
      <div class="space-y-6">
        <div v-for="index in 4" :key="index">
          <h3 class="mb-2 font-semibold">{{ t(`dateCalc.q${index}`) }}</h3>
          <p class="leading-7 text-gray-600">{{ t(`dateCalc.a${index}`) }}</p>
        </div>
      </div>
    </section>

    <section class="mt-12">
      <h2 class="mb-4 text-xl font-bold">{{ t('dateCalc.related') }}</h2>
      <div class="flex flex-wrap gap-3">
        <NuxtLinkLocale to="/date-format" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('dateFormat.title') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale to="/text-dedup" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('textDedup.title') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale to="/token-generator" class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('tokenGenerator.title') }}
        </NuxtLinkLocale>
      </div>
    </section>
  </div>
</template>

<script setup>
// New intent space: "date calculator" (days between dates / add or subtract
// days). Measured at ~18x the demand of "compress image" with six independent
// sites in the top 10, and the page needs no library at all — it is pure date
// arithmetic, so nothing here can lie about what it does.
import { computed } from 'vue'
import { getToolFaq } from '~/data/tool-content'

const { t } = useI18n()

const pageKeywords = computed(() => t('dateCalc.seoKeywords'))

useToolSeo({
  title: computed(() => t('dateCalc.seoTitle')),
  description: computed(() => t('dateCalc.seoDescription')),
  keywords: pageKeywords,
  featureList: computed(() => pageKeywords.value.split(',').map(item => item.trim()).filter(Boolean)),
  faqItems: computed(() => [
    ...[1, 2, 3, 4].map(index => ({
      q: t(`dateCalc.q${index}`),
      a: t(`dateCalc.a${index}`)
    })),
    ...getToolFaq('/date-calculator')
  ]),
  dateModified: '2026-12-13',
  schemaProperties: { category: 'Utilities' }
})
</script>
