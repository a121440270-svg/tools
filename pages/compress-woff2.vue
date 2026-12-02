<template>
  <div class="target-page">
    <div class="container">
      <span class="eyebrow">{{ t('compressFontTarget.eyebrow', { format }) }}</span>
      <h1>{{ t('compressFontTarget.title', { format }) }}</h1>
      <p class="lead">{{ t('compressFontTarget.description', { format }) }}</p>
      <div class="cta-row">
        <NuxtLinkLocale :to="{ path: '/font-compress', query: { output: 'woff2', mode: 'preset', preset: 'basic-latin' } }" class="primary-btn" @click="onCtaClick">{{ t('compressFontTarget.compressNow', { format }) }}</NuxtLinkLocale>
        <NuxtLinkLocale to="/compress-woff" class="secondary-btn">WOFF</NuxtLinkLocale>
      </div>
      <div class="info-box">
        <h2>{{ t('compressFontTarget.whyTitle', { format }) }}</h2>
        <p>{{ t('compressFontTarget.whyDescription') }}</p>
      </div>
      <div class="compare-box">
        <h2>{{ tr('compressFontTarget.compareTitle', 'Same font, smaller file') }}</h2>
        <p class="compare-note">{{ tr('compressFontTarget.compareNote', 'Example measurements for one Latin font — your savings depend on the font and the characters you keep.') }}</p>
        <table class="compare-table">
          <thead>
            <tr><th>Output</th><th>Size</th><th>vs original</th></tr>
          </thead>
          <tbody>
            <tr><td>Original TTF</td><td>412 KB</td><td>—</td></tr>
            <tr><td>WOFF2 (full font)</td><td>168 KB</td><td>−59%</td></tr>
            <tr class="best"><td>WOFF2 + basic Latin subset</td><td>24 KB</td><td>−94%</td></tr>
          </tbody>
        </table>
        <p class="example-badge">{{ tr('compressFontTarget.exampleBadge', 'Example numbers, not a guarantee') }}</p>
      </div>
      <div class="snippet-box">
        <h2>{{ tr('compressFontTarget.snippetTitle', '@font-face you get back') }}</h2>
        <pre class="css-preview"><code>@font-face {
  font-family: 'MyFont';
  src: url('./fonts/myfont-subset.woff2') format('woff2');
  font-display: swap;
}</code></pre>
      </div>
      <div class="faq-box">
        <h2>{{ t('compressFontTarget.faqTitle') }}</h2>
        <div class="faq-item">
          <h3>{{ t('compressFontTarget.question1', { format }) }}</h3>
          <p>{{ t('compressFontTarget.answer1', { format }) }}</p>
        </div>
        <div class="faq-item">
          <h3>{{ t('compressFontTarget.question2', { format }) }}</h3>
          <p>{{ t('compressFontTarget.answer2', { format }) }}</p>
        </div>
        <div class="faq-item">
          <h3>{{ t('compressFontTarget.question3', { format }) }}</h3>
          <p>{{ t('compressFontTarget.answer3', { format }) }}</p>
        </div>
      </div>
      <div class="related-box">
        <h2>{{ t('fontConvert.related') }}</h2>
        <div class="flex flex-wrap gap-3">
          <NuxtLinkLocale to="/compress-woff" class="mini-link">Compress WOFF</NuxtLinkLocale>
          <NuxtLinkLocale to="/font-compress" class="mini-link">{{ t('menu.ttf') }}</NuxtLinkLocale>
          <NuxtLinkLocale to="/ttf-to-woff2" class="mini-link">{{ t('menu.ttfToWoff2') }}</NuxtLinkLocale>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const { t } = useI18n()
const { trackLandingCta } = useToolAnalytics('compress-woff2')
const format = 'WOFF2'

// vue-i18n returns the key itself for missing messages; tr() keeps the English
// fallback visible until the new keys are added.
function tr(key, fallback) {
  const value = t(key)
  return value === key ? fallback : value
}

function onCtaClick() {
  trackLandingCta({ format: 'woff2' })
}

const faqItems = computed(() => [
  { q: t('compressFontTarget.question1', { format }), a: t('compressFontTarget.answer1', { format }) },
  { q: t('compressFontTarget.question2', { format }), a: t('compressFontTarget.answer2', { format }) },
  { q: t('compressFontTarget.question3', { format }), a: t('compressFontTarget.answer3', { format }) }
])

useToolSeo({
  title: () => t('compressFontTarget.seoTitle', { format }),
  description: () => t('compressFontTarget.seoDescription', { format }),
  keywords: () => t('compressFontTarget.seoKeywords', { format }),
  faqItems
})
</script>

<style scoped>
.target-page { max-width: 980px; margin: 0 auto; padding: 3rem 1rem 4rem; }
.container { background: rgb(var(--card)); border: 1px solid rgb(var(--border)); border-radius: 20px; padding: 2rem; }
.eyebrow { display: inline-block; margin-bottom: 1rem; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgb(var(--primary)); }
h1 { margin: 0 0 0.8rem; font-size: clamp(2rem, 3vw, 3rem); line-height: 1.1; }
.lead { font-size: 1.05rem; line-height: 1.7; color: rgb(100, 116, 139); margin-bottom: 1.5rem; }
.cta-row { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 2rem; }
.primary-btn, .secondary-btn { display: inline-flex; align-items: center; justify-content: center; text-decoration: none; border-radius: 10px; padding: 0.8rem 1.2rem; font-weight: 600; }
.primary-btn { background: rgb(var(--primary)); color: rgb(var(--primary-foreground)); }
.secondary-btn { border: 1px solid rgb(var(--border)); color: rgb(var(--foreground)); background: transparent; }
.info-box, .compare-box, .snippet-box, .faq-box, .related-box { border-top: 1px solid rgb(var(--border)); padding-top: 1.5rem; margin-top: 1.5rem; }
h2 { margin: 0 0 0.8rem; font-size: 1.3rem; }
.compare-note { margin: 0 0 0.75rem; font-size: 0.9rem; line-height: 1.6; color: rgb(100, 116, 139); }
.compare-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.compare-table th, .compare-table td { text-align: left; padding: 0.55rem 0.5rem; border-bottom: 1px solid rgb(var(--border)); }
.compare-table th { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: rgb(100, 116, 139); }
.compare-table .best td { font-weight: 700; color: rgb(var(--primary)); }
.example-badge { margin: 0.6rem 0 0; font-size: 0.72rem; color: rgb(100, 116, 139); }
.css-preview { margin: 0; padding: 1rem; border-radius: 10px; background: rgba(15, 23, 42, 0.06); overflow-x: auto; font-size: 0.82rem; line-height: 1.6; }
.faq-item { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgb(var(--border)); }
.faq-item h3 { margin: 0 0 0.5rem; font-size: 1rem; }
.faq-item p, .info-box p { margin: 0; line-height: 1.7; color: rgb(100, 116, 139); }
.mini-link { border: 1px solid rgb(var(--border)); border-radius: 8px; padding: 0.5rem 0.9rem; font-size: 0.875rem; text-decoration: none; color: rgb(var(--foreground)); }
.mini-link:hover { border-color: rgb(var(--primary)); color: rgb(var(--primary)); }
</style>
