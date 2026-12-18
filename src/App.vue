<template>
  <RouterView />
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'
import { useUpdateChecker } from '@/hooks/update'

defineOptions({
  name: 'App',
})

const appStore = useAppStore()
appStore.compareLayoutConfig()

// 开发环境不引入自动更新
if (!import.meta.env.DEV) {
  useUpdateChecker()
}
</script>

<style scoped></style>
