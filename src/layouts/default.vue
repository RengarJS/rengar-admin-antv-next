<template>
  <Transition name="layout" mode="out-in">
    <component :is="layoutComponent" />
  </Transition>
</template>

<script setup lang="ts">
import { getLayout } from './strategies'
import { useAppStore } from '@/stores'

const appStore = useAppStore()
const layoutComponent = computed(() => getLayout(appStore.userConfig.layoutMode))
</script>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .layout-enter-active,
  .layout-leave-active {
    transition: transform 0.25s ease;
  }

  .layout-enter-active :deep(.ant-layout-sider),
  .layout-leave-active :deep(.ant-layout-sider) {
    overflow: hidden;
    transition: all 0.25s ease;
  }

  .layout-enter-from :deep(.ant-layout-sider),
  .layout-leave-to :deep(.ant-layout-sider) {
    flex-basis: 0 !important;
    min-width: 0 !important;
    max-width: 0 !important;
    width: 0 !important;
    border-width: 0;
  }
}
</style>
