<template>
  <div class="mx-auto max-w-4xl py-6 sm:py-9">
    <header class="reveal mb-6" style="--rd: 20ms">
      <p class="kicker">{{ t('kidsPiano.badge') }}</p>
      <h1 class="mt-3 max-w-3xl font-display text-[1.75rem] font-bold leading-[1.12] tracking-tight sm:text-4xl dark:text-white">
        {{ t('kidsPiano.title') }}
      </h1>
      <p class="mt-2.5 max-w-3xl text-[15px] leading-7 text-slate-600 sm:text-base dark:text-slate-300">
        {{ t('kidsPiano.lead') }}
      </p>
      <p class="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
        <span class="inline-flex items-center gap-1">
          <span class="text-emerald-600 dark:text-emerald-400" aria-hidden="true">✓</span>{{ t('kidsPiano.trustNoSignup') }}
        </span>
        <span class="text-slate-300 dark:text-slate-600" aria-hidden="true">•</span>
        <span class="inline-flex items-center gap-1">
          <span class="text-emerald-600 dark:text-emerald-400" aria-hidden="true">✓</span>{{ t('kidsPiano.trustBrowser') }}
        </span>
        <span class="text-slate-300 dark:text-slate-600" aria-hidden="true">•</span>
        <span class="inline-flex items-center gap-1">
          <span class="text-emerald-600 dark:text-emerald-400" aria-hidden="true">✓</span>{{ t('kidsPiano.trustNoMic') }}
        </span>
      </p>
    </header>

    <KidsPiano />

    <section class="mt-12 border-t border-slate-200 pt-8 dark:border-slate-700">
      <h2 class="mb-6 font-display text-2xl font-bold tracking-tight dark:text-white">{{ t('kidsPiano.faqTitle') }}</h2>
      <div class="grid gap-6 sm:grid-cols-2">
        <div v-for="index in 6" :key="index">
          <h3 class="mb-2 text-base font-semibold leading-snug dark:text-slate-100">{{ t(`kidsPiano.q${index}`) }}</h3>
          <p class="text-sm leading-7 text-slate-600 dark:text-slate-300">{{ t(`kidsPiano.a${index}`) }}</p>
        </div>
      </div>
    </section>

    <section class="mt-10">
      <h2 class="mb-4 font-display text-xl font-bold dark:text-white">{{ t('kidsPiano.related') }}</h2>
      <div class="flex flex-wrap gap-3">
        <NuxtLinkLocale to="/spin-the-wheel" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('home.tools.wheel.name') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale to="/random-name-picker-no-repeats" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('home.tools.wheelNoRepeats.name') }}
        </NuxtLinkLocale>
        <NuxtLinkLocale to="/date-calculator" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-800 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">
          {{ t('dateCalc.nav') }}
        </NuxtLinkLocale>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getToolFaq } from '~/data/tool-content'

const { t } = useI18n()

const pageKeywords = computed(() => t('kidsPiano.seoKeywords'))

useToolSeo({
  title: computed(() => t('kidsPiano.seoTitle')),
  description: computed(() => t('kidsPiano.seoDescription')),
  keywords: pageKeywords,
  applicationCategory: 'EducationalApplication',
  featureList: computed(() => [
    t('kidsPiano.featureKeys'),
    t('kidsPiano.featureTimbres'),
    t('kidsPiano.featureSongs'),
    t('kidsPiano.featureCustom'),
    t('kidsPiano.featureListen'),
    t('kidsPiano.featureFollow'),
    t('kidsPiano.featureHabit'),
    t('kidsPiano.featurePrivate')
  ]),
  faqItems: computed(() => [
    ...[1, 2, 3, 4, 5, 6].map(index => ({
      q: t(`kidsPiano.q${index}`),
      a: t(`kidsPiano.a${index}`)
    })),
    ...getToolFaq('/kids-piano')
  ]),
  dateModified: '2026-12-24',
  schemaProperties: { category: 'Kids & Education' }
})
</script>
