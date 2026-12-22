<template>
  <NuxtLayout>
    <NuxtPage />
    <PrivacyConsent />
  </NuxtLayout>
</template>

<script setup lang="ts">
import PrivacyConsent from '~/components/PrivacyConsent.vue'
import { ID_INJECTION_KEY } from 'element-plus'
import { provide } from 'vue'
import { nextTick, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { useRoute } from 'vue-router'

provide(ID_INJECTION_KEY, {
  prefix: Math.random().toString(36).substr(2, 10),
  current: 0
})

const route = useRoute()
const nonToolRoutePrefixes = ['/about', '/admin', '/auth', '/blog', '/pay', '/profile', '/prompts']

// AdSense must be present on content pages (including the homepage, which does
// not use the default layout) but never on account, admin, payment or UGC pages.
const noIndexPrefixes = ['/admin', '/auth', '/profile', '/pay', '/blog/post', '/prompts/public']
const isNoIndexPage = computed(() => {
  const path = route.path.replace(/^\/(zh|ja|de|fr|ar)(?=\/|$)/, '') || '/'
  return noIndexPrefixes.some(prefix => path === prefix || path.startsWith(`${prefix}/`)) ||
    /^\/prompts\/[^/]+$/.test(path)
})

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://onlitools.com/#organization',
  name: 'OnliTool',
  alternateName: 'onlitools.com',
  url: 'https://onlitools.com/',
  description:
    'Free browser-based tools for image processing, file conversion and text utilities. Files are processed locally and never uploaded.',
  logo: {
    '@type': 'ImageObject',
    url: 'https://onlitools.com/logo.svg',
    width: 512,
    height: 512
  }
}

// Consent Mode v2 must be initialised before AdSense/GA scripts run. Default
// to denied for new visitors, then mirror the stored choice from
// components/PrivacyConsent.vue; plugins/adsense-consent.client.ts pushes
// `consent update` whenever the visitor changes their choice.
const consentBootstrap = `(function(){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};var c={analytics:false,ads:false};try{var r=localStorage.getItem('cookie_consent');if(r)c=JSON.parse(r)||c}catch(e){}var a=c.ads?'granted':'denied';window.gtag('consent','default',{ad_storage:a,ad_user_data:a,ad_personalization:a,analytics_storage:c.analytics?'granted':'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500})})();`

useHead(() => ({
  link: [
    // Machine-readable site summary for AI assistants and answer engines.
    { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'LLM site summary' }
  ],
  script: [
    {
      key: 'consent-default',
      type: 'application/javascript',
      children: consentBootstrap,
      // Numeric weights sort inline scripts below async scripts (Unhead maps
      // async to 30 and inline sync to 50), so 0 guarantees this runs before
      // adsbygoogle.js and establishes Consent Mode defaults first.
      tagPriority: 0
    },
    ...(isNoIndexPage.value
      ? []
      : [
          {
            src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1963722206933589',
            async: true,
            crossorigin: 'anonymous'
          },
          {
            key: 'organization-schema',
            type: 'application/ld+json',
            children: JSON.stringify(organizationSchema)
          }
        ])
  ],
  meta: isNoIndexPage.value
    ? []
    : [
        // Let Google show full snippets and large image previews in Search and
        // AI Overviews instead of truncating descriptions.
        { name: 'robots', content: 'max-snippet:-1, max-image-preview:large, max-video-preview:-1' }
      ]
}))
const localePrefix = /^\/(zh|ja|de|fr|ar)(?=\/|$)/
let activeToolPage: { name: string; url: string } | null = null

function getToolPage(path: string) {
  const normalizedPath = path.replace(localePrefix, '') || '/'
  if (normalizedPath === '/' || nonToolRoutePrefixes.some(prefix => normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`))) {
    return null
  }

  const name = document.querySelector('h1')?.textContent?.trim() || document.title.trim() || normalizedPath.split('/').filter(Boolean).pop()?.replace(/[-_]/g, ' ') || '未知'
  return { name, url: window.location.href }
}

function notifyTool(action: 'enter' | 'leave', page: { name: string; url: string }) {
  return $fetch('/api/notify/tool', {
    method: 'POST',
    body: { action, toolName: page.name, pageUrl: page.url }
  }).catch(error => console.debug('Tool notification skipped', error))
}

function notifyOnPageHide() {
  if (!activeToolPage) return
  const payload = JSON.stringify({
    action: 'leave',
    toolName: activeToolPage.name,
    pageUrl: activeToolPage.url
  })
  const body = new Blob([payload], { type: 'application/json' })
  if (!navigator.sendBeacon('/api/notify/tool', body)) {
    void fetch('/api/notify/tool', { method: 'POST', body, keepalive: true })
  }
}

function notifyOnPageShow(event: PageTransitionEvent) {
  if (event.persisted && activeToolPage) void notifyTool('enter', activeToolPage)
}

async function trackToolRoute(path: string) {
  await nextTick()
  const nextPage = getToolPage(path)
  if (activeToolPage?.url === nextPage?.url) return
  if (activeToolPage) await notifyTool('leave', activeToolPage)
  activeToolPage = nextPage
  if (nextPage) void notifyTool('enter', nextPage)
}

async function submitCurrentPage() {
  try {
    await $fetch('/api/seo/baidu-submit', {
      method: 'POST',
      body: { url: window.location.href }
    })
  } catch (error) {
    console.debug('Baidu page submission skipped', error)
  }
}

onMounted(() => {
  submitCurrentPage()
  void trackToolRoute(route.path)
  window.addEventListener('pagehide', notifyOnPageHide)
  window.addEventListener('pageshow', notifyOnPageShow)
})
watch(() => route.fullPath, submitCurrentPage)
watch(() => route.path, trackToolRoute, { flush: 'post' })
onBeforeUnmount(() => {
  window.removeEventListener('pagehide', notifyOnPageHide)
  window.removeEventListener('pageshow', notifyOnPageShow)
})
</script>
