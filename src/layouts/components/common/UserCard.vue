<template>
  <ADropdown
    :trigger="appStore.isMobile ? ['click'] : ['hover']"
    :menu="{ items: options, onClick: ({ key }) => handleSelect(String(key)) }"
  >
    <div class="flex cursor-pointer items-center gap-2 rounded-2xl px-2 py-1 hover:text-primary">
      <div class="i-line-md:account text-xl"></div>
      <span v-if="!appStore.isMobile" class="max-w-[120px] truncate text-base">{{ authStore.user?.username }}</span>
    </div>
  </ADropdown>

  <PasswordModal v-model:show="showModal" />
</template>

<script setup lang="ts">
import { useAuthStore, useAppStore } from '@/stores'
import { to } from 'await-to-js'
import { useRouterHook } from '@/hooks/router'
import PasswordModal from './PasswordModal.vue'

const authStore = useAuthStore()
const appStore = useAppStore()

const options = [
  {
    label: '修改密码',
    key: 'password',
  },
  {
    label: '退出登录',
    key: 'loginout',
  },
]

function handleSelect(key: string) {
  switch (key) {
    case 'password':
      handleChangePassword()
      break
    case 'loginout':
      handleLoginOut()
      break
  }
}

const showModal = ref(false)
function handleChangePassword() {
  showModal.value = true
}

const { routerReplaceToLogin } = useRouterHook()

const router = useRouter()
function handleLoginOut() {
  window.$modal.confirm({
    title: '温馨提示',
    content: '确定要退出登录吗？',
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      const [err] = await to(authStore.authLoginOutAction())
      if (err) throw err
      window.$message.success('退出登录成功')
      routerReplaceToLogin(router.currentRoute.value.fullPath)
    },
  })
}
</script>

<style scoped></style>
