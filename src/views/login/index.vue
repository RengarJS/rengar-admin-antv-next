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

        <AFormItem name="captchaCode">
          <div class="h-full w-full flex gap-4">
            <AInput class="flex-1" v-model:value="formData.captchaCode" placeholder="请输入验证码" allow-clear />

            <ASpin :spinning="captchaLoading">
              <img class="h-10 w-[120px] cursor-pointer" :src="captchaImage" @click="getChapter" />
            </ASpin>
          </div>
        </AFormItem>
        <AFormItem>
          <AButton type="primary" :loading html-type="submit" shape="round" block>登录</AButton>
        </AFormItem>
      </AForm>
    </ACard>
    <TopWave />
    <BottomWave />
    <FooterInfo />
  </div>
</template>

<script setup lang="ts">
import { to } from 'await-to-js'
import { useAuthStore } from '@/stores'
import { useLoading } from '@/hooks/loading'
import { generateCaptchaApi } from '@/api/common/capcha'
import type { FormInstance, FormProps } from 'antdv-next'
import BottomWave from './components/BottomWave.vue'
import TopWave from './components/TopWave.vue'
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

const formData = reactive({
  username: 'preview001',
  password: 'rengaradmin2025',
  captchaId: 0,
  captchaCode: '',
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
  captchaCode: [
    {
      required: true,
      trigger: ['change', 'blur'],
      message: '请输入验证码',
    },
  ],
}

const captchaLoading = ref(false)
const captchaImage = ref('')

async function getChapter() {
  captchaLoading.value = true
  formData.captchaCode = ''
  const [err, res] = await to(generateCaptchaApi())
  captchaLoading.value = false
  if (err) {
    formData.captchaCode = ''
    return
  }
  captchaImage.value = res.image
  formData.captchaId = res.captchaId
}

getChapter()

const authStore = useAuthStore()

const { loading, startLoading, endLoading } = useLoading()

const route = useRoute()
const router = useRouter()
const redirect = route.query.redirect ? decodeURIComponent(route.query.redirect as string) : undefined
async function handleSubmit() {
  startLoading()
  const [err] = await to(formRef.value!.validate())
  if (err) {
    endLoading()
    return
  }
  const [loginErr] = await to(authStore.authLoginAction(formData))
  if (loginErr) {
    getChapter()
    endLoading()
    return
  }
  window.$message.success('登录成功')
  router.replace(redirect || '/')
}
</script>

<style scoped></style>
