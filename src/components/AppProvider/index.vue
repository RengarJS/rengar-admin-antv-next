<template>
  <AConfigProvider :theme="themeConfig" :locale="zhCN">
    <AApp class="min-h-screen" style="background: var(--ant-color-bg-layout)">
      <GlobalUiTool />
      <AppWaterMark />
      <div v-if="loadingBarState" class="route-loading-bar" :class="loadingBarState" aria-hidden="true" />
      <App />
    </AApp>
  </AConfigProvider>
</template>

<script setup lang="ts">
import { App as AntdApp, theme } from 'antdv-next'
import zhCN from 'antdv-next/dist/locale/zh_CN'
import { useAppStore } from '@/stores'
import { createTextVNode } from 'vue'
import App from '@/App.vue'
import AppWaterMark from '@/layouts/components/AppWaterMark.vue'

defineOptions({
  name: 'AppProvider',
})

const appStore = useAppStore()
const themeConfig = computed(() => ({
  algorithm: appStore.theme === 'light' ? theme.defaultAlgorithm : theme.darkAlgorithm,
  token: {
    colorPrimary: appStore.userConfig.primaryColor,
  },
}))

const loadingBarState = ref<'loading' | 'finished' | 'error' | ''>('')
let loadingBarTimer: ReturnType<typeof setTimeout> | undefined

function stopLoadingBar(state: 'finished' | 'error') {
  clearTimeout(loadingBarTimer)
  if (!loadingBarState.value) return
  loadingBarState.value = state
  loadingBarTimer = setTimeout(() => {
    loadingBarState.value = ''
  }, 200)
}

const GlobalUiTool = defineComponent({
  name: 'GlobalUiTool',
  setup() {
    const { message, modal, notification } = AntdApp.useApp()
    window.$message = message
    window.$modal = modal
    window.$notification = notification
    window.$loadingBar = {
      start() {
        clearTimeout(loadingBarTimer)
        loadingBarState.value = 'loading'
      },
      finish: () => stopLoadingBar('finished'),
      error: () => stopLoadingBar('error'),
    }
    onUnmounted(() => clearTimeout(loadingBarTimer))
    return () => createTextVNode()
  },
})
</script>

<style scoped>
.route-loading-bar {
  position: fixed;
  z-index: 10000;
  top: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: var(--ant-color-primary);
  transform-origin: left;
  pointer-events: none;
}
.route-loading-bar.loading {
  animation: route-progress 2s ease-out forwards;
}
.route-loading-bar.error {
  background: var(--ant-color-error);
}
@keyframes route-progress {
  from {
    transform: scaleX(0.05);
  }
  to {
    transform: scaleX(0.9);
  }
}
</style>
