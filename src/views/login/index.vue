<template>
  <div class="relative overflow-hidden bg-primary-100 h-screen dark:bg-primary-900">
    <ACard class="absolute-center z-1 max-w-400px w-[90%]" variant="borderless" hoverable>
      <div class="flex-center text-2xl text-primary">
        <ThemeControl />
      </div>

      <div class="mt-4 flex-center gap-4 text-primary">
        <SvgIcon local-icon="i-local-logo" class="text-6xl text-primary"></SvgIcon>
        <div class="text-3xl">{{ title }}</div>
      </div>

      <AForm
        :validate-trigger="['change', 'blur']"
        @finish="handleSubmit"
        :model="formData"
        ref="formRef"
        :rules
        layout="vertical"
        size="large"
        class="mt-6"
      >
        <AFormItem name="username">
          <AInput v-model:value="formData.username" placeholder="请输入用户名" allow-clear />
        </AFormItem>
        <AFormItem name="password">
          <AInputPassword v-model:value="formData.password" placeholder="请输入密码" allow-clear />
        </AFormItem>
        <AFormItem>
          <AButton type="primary" :loading html-type="submit" shape="round" block>登录</AButton>
        </AFormItem>
      </AForm>
    </ACard>

    <SliderCaptchaModal v-model:open="captchaVisible" @success="handleCaptchaSuccess" />

    <TopWave />
    <BottomWave />
    <FooterInfo />
  </div>
</template>

<script setup lang="ts">
import { to } from 'await-to-js'
import { useAuthStore } from '@/stores'
import { useLoading } from '@/hooks/loading'
import type { FormInstance, FormProps } from 'antdv-next'
import BottomWave from './components/BottomWave.vue'
import TopWave from './components/TopWave.vue'
import SliderCaptchaModal from './components/SliderCaptchaModal.vue'
import ThemeControl from '@/layouts/components/common/ThemeControl.vue'
import FooterInfo from './components/FooterInfo.vue'

definePage({
  meta: {
    title: '登录',
    layout: false,
    hideInMenu: true,
  },
})

const title = import.meta.env.VITE_APP_TITLE

const isDev = import.meta.env.DEV

const formData = reactive({
  username: isDev ? 'admin' : 'user001',
  password: isDev ? 'admin@2027' : 'rengar-admin',
})
const formRef = useTemplateRef<FormInstance>('formRef')
const rules: NonNullable<FormProps['rules']> = {
  username: [
    {
      required: true,
      trigger: ['change', 'blur'],
      message: '请输入用户名',
    },
  ],
  password: [
    {
      required: true,
      trigger: ['change', 'blur'],
      message: '请输入密码',
    },
  ],
}

const captchaVisible = ref(false)
const authStore = useAuthStore()
const { loading, startLoading, endLoading } = useLoading()

const route = useRoute()
const router = useRouter()
const redirect = route.query.redirect ? decodeURIComponent(route.query.redirect as string) : undefined

async function handleSubmit() {
  if (loading.value) return
  const [err] = await to(formRef.value!.validate())
  if (err) return
  captchaVisible.value = true
}

async function handleCaptchaSuccess(captchaToken: string) {
  if (loading.value) return
  startLoading()
  const [loginErr] = await to(
    authStore.authLoginAction({
      username: formData.username,
      password: formData.password,
      captchaToken,
    }),
  )
  endLoading()
  if (loginErr) return
  window.$message.success('登录成功')
  router.replace(redirect || '/')
}
</script>

<style scoped></style>
