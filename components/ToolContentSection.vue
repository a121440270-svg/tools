<template>
  <section
    v-if="content"
    class="mx-auto mt-10 max-w-3xl rounded-2xl border border-slate-200 bg-white/70 p-5 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 sm:p-6"
  >
    <h2 class="mb-3 text-xl font-semibold text-slate-900 dark:text-white">{{ content.heading }}</h2>
    <p v-for="paragraph in content.paragraphs" :key="paragraph" class="mb-3 text-sm leading-7">
      {{ paragraph }}
    </p>
    <ul v-if="content.bullets?.length" class="list-disc space-y-1.5 ps-5 text-sm leading-6">
      <li v-for="bullet in content.bullets" :key="bullet">{{ bullet }}</li>
    </ul>

    <!-- Direct answers: one self-contained paragraph per question so an AI
         assistant can quote it without the surrounding page. Same array feeds
         the page's FAQPage schema, so visible copy and structured data match. -->
    <div v-if="content.faq?.length" class="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
      <h3 class="mb-3 text-base font-semibold text-slate-900 dark:text-white">Quick answers</h3>
      <div v-for="item in content.faq" :key="item.q" class="mt-4 first:mt-0">
        <h4 class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ item.q }}</h4>
        <p class="mt-1 text-sm leading-7">{{ item.a }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import toolContent from '~/data/tool-content'

const route = useRoute()

const normalizedPath = computed(() => {
  const path = route.path.replace(/^\/(zh|ja|de|fr|ar)(?=\/|$)/, '').replace(/\/+$/, '')
  return path || '/'
})

const content = computed(() => toolContent[normalizedPath.value] || null)
</script>
