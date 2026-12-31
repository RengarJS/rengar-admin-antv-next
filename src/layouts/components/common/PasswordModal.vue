<template>
  <AModal
    v-model:open="show"
    ok-text="确定"
    cancel-text="取消"
    :confirm-loading="loading"
    destroy-on-hidden
    title="修改密码"
    @ok="handleSubmit"
  >
    <AForm
      :validate-trigger="['change', 'blur']"
      :model="formValue"
      :rules
      layout="horizontal"
      :label-col="{ flex: '90px' }"
      ref="formRef"
      class="py-8"
    >
      <AFormItem name="oldPassword" label="旧密码">
        <AInputPassword v-model:value="formValue.oldPassword" placeholder="请输入旧密码" />
      </AFormItem>
      <AFormItem name="newPassword" label="新密码">
        <AInputPassword v-model:value="formValue.newPassword" placeholder="请输入新密码" />
      </AFormItem>
      <AFormItem name="confirmPassword" label="确认密码">
        <AInputPassword v-model:value="formValue.confirmPassword" placeholder="请再次输入新密码" />
      </AFormItem>
    </AForm>
  </AModal>
</template>

<script setup lang="ts">
import { authPasswordApi } from '@/api/common/auth'
import { to } from 'await-to-js'
import { useRouterHook } from '@/hooks/router'
import { useLoading } from '@/hooks/loading'
import { useAuthStore } from '@/stores'
import type { FormInstance, FormProps } from 'antdv-next'

const show = defineModel<boolean>('show', {
  required: true,
})

const rules: NonNullable<FormProps['rules']> = {
  oldPassword: [
    {
      required: true,
      message: '请输入旧密码',
      trigger: ['blur', 'change'],
    },
  ],
  newPassword: [
    {
      required: true,
      message: '请输入新密码',
      trigger: ['blur', 'change'],
    },
  ],
  confirmPassword: [
    {
      required: true,
      validator: async (_, value: string) => {
        if (!value) {
          throw new Error('请再次输入新密码')
        }
        if (value !== formValue.newPassword) {
          throw new Error('两次输入的密码不一致')
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
}

const formValue = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const formRef = useTemplateRef<FormInstance>('formRef')

const { loading, startLoading, endLoading } = useLoading()
const { routerReplaceToLogin } = useRouterHook()
const authStore = useAuthStore()

const router = useRouter()
async function handleSubmit() {
  startLoading()
  const [err] = await to(formRef.value!.validate())

  if (err) {
    endLoading()
    return false
  }
  const [err1] = await to(
    authPasswordApi({
      oldPassword: formValue.oldPassword,
      newPassword: formValue.newPassword,
    }),
  )
  endLoading()
  if (err1) {
    return false
  }
  window.$message.success('修改密码成功，请重新登录')
  authStore.reset()
  routerReplaceToLogin(router.currentRoute.value.fullPath)
  show.value = false
  return true
}
</script>

<style scoped></style>
