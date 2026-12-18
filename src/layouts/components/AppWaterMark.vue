<template>
  <AWatermark
    v-if="appStore.userConfig.showWaterMark"
    :content
    :font="{ fontSize: 16 }"
    :width="320"
    :height="200"
    :offset="[12, 60]"
    :rotate="-15"
    :style="{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999 }"
  />
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'

const content = import.meta.env.VITE_APP_TITLE
const appStore = useAppStore()
</script>
