<template>
  <ATooltip v-if="appStore.isPc" placement="bottom">
    <template #title><span>系统配置</span></template>
    <div class="flex-center cursor-pointer rounded-sm p-1 hover:text-primary" @click="appStore.toggleConfigDrawer">
      <IClaritySettingsLine></IClaritySettingsLine>
    </div>
  </ATooltip>

  <div v-else class="flex-center cursor-pointer rounded-sm p-1 hover:text-primary" @click="appStore.toggleConfigDrawer">
    <IClaritySettingsLine></IClaritySettingsLine>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'
const appStore = useAppStore()
</script>

<style scoped></style>
