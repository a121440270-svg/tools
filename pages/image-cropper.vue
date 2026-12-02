<template>
  <ToolLandingLayout
    badge="Image cropper"
    :title="intentTitle"
    :description="intentDescription"
    primaryHref="#tool"
    primaryText="Crop an image"
    secondaryHref="/"
    secondaryText="Browse all tools"
    :points="[
      'Upload JPG, PNG, WEBP, or SVG files locally',
      'Pick Instagram 1:1, 4:5, 16:9, 9:16 or a passport / ID ratio in one click',
      'Export the cropped image instantly in-browser'
    ]"
    :features="[
      { title: 'Scene-ready ratios', text: 'One-tap presets for Instagram posts and stories, YouTube covers, and passport or ID photos.' },
      { title: 'Custom framing', text: 'Adjust the selection precisely to keep only the exact part of the image you need.' },
      { title: 'Fast export', text: 'Download the final result immediately after cropping, then compress or convert it without re-uploading.' }
    ]"
  >
    <ImageCropperTool />
  </ToolLandingLayout>
</template>

<script setup>
import { computed } from 'vue'

const { t } = useI18n()

function tOr(key, fallback) {
  const value = t(key)
  return value && value !== key ? value : fallback
}

const intentTitle = computed(() => tOr('imageTools.cropper.intentTitle', 'Crop Image Online'))
const intentDescription = computed(() => tOr(
  'imageTools.cropper.intentDescription',
  'Crop any photo to Instagram 1:1 or 4:5, YouTube 16:9, story 9:16, or a passport / ID ratio right in your browser. No upload, no sign-up.'
))
</script>
