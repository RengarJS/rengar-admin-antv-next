<template>
  <AModal
    v-model:open="show"
    title="修改密码"
    ok-text="确定"
    cancel-text="取消"
    :confirm-loading="loading"
    destroy-on-hidden
    :after-open-change="(open: boolean) => open && handleOpen()"
    :after-close="handleClose"
    @ok="handleSubmit"
  >
    <AForm
      :validate-trigger="['change', 'blur']"
      ref="formRef"
      :model="formValue"
      :rules
      class="my-8"
      size="small"
      layout="horizontal"
      :label-col="{ flex: '90px' }"
    >
      <AFormItem name="newPassword" label="新密码">
        <AInputPassword v-model:value="formValue.newPassword" placeholder="请输入新密码" />
      </AFormItem>
      <AFormItem name="confirmPassword" label="确认密码">
        <AInputPassword v-model:value="formValue.confirmPassword" placeholder="请再次输入新密码" />
      </AFormItem>
    </AForm>
  </AModal>
</template>

<script setup lang="tsx">
import { userPasswordApi } from '@/api/setting/user'

import { type FormProps, type FormInstance } from 'antdv-next'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { record } = defineProps<{
  record?: Api.Setting.User
}>()

const formValue = ref<Api.Setting.PasswordDTO>({
  id: 0,
  newPassword: '',
  confirmPassword: '',
})
const formRef = useTemplateRef<FormInstance>('formRef')
const rules: NonNullable<FormProps['rules']> = {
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
        if (value !== formValue.value.newPassword) {
          throw new Error('两次输入的密码不一致')
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
}

function handleClose() {
  formValue.value = {
    id: 0,
    newPassword: '',
    confirmPassword: '',
  }
}

function handleOpen() {
  if (record) {
    formValue.value.id = record.id
  }
}

const loading = ref(false)
async function handleSubmit() {
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const [err] = await to(userPasswordApi(unref(formValue)))
  loading.value = false
  if (err) return
  window.$message?.success('修改密码成功')
  show.value = false
  return true
}
</script>

<style scoped></style>
