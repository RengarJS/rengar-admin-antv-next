<template>
  <AModal
    v-model:open="show"
    :title="record ? '编辑用户' : '新增用户'"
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
      :model="formData"
      :rules
      class="my-8"
      size="small"
      layout="horizontal"
      :label-col="{ flex: '90px' }"
    >
      <AFormItem label="账户名" name="username">
        <AInput v-model:value="formData.username" placeholder="账户名" />
      </AFormItem>
      <AFormItem v-if="!record" label="密码" name="password">
        <AInput v-model:value="formData.password" placeholder="密码" />
      </AFormItem>
      <AFormItem v-if="!record" label="确认密码" name="confirmPassword">
        <AInput v-model:value="formData.confirmPassword" placeholder="确认密码" />
      </AFormItem>
      <AFormItem label="角色绑定" name="roleIds">
        <ASelect
          v-model:value="formData.roleIds"
          :options="roleList"
          mode="multiple"
          :field-names="{ label: 'name', value: 'id' }"
          placeholder="请绑定角色"
        />
      </AFormItem>
      <AFormItem label="状态" name="status">
        <ARadioGroup v-model:value="formData.status">
          <ARadio :value="1">启用</ARadio>
          <ARadio :value="0">禁用</ARadio>
        </ARadioGroup>
      </AFormItem>
    </AForm>
  </AModal>
</template>

<script setup lang="tsx">
import { userAddApi, userEditApi, userDetailApi } from '@/api/setting/user'
import { roleListEnabledApi } from '@/api/setting/role'

import { type FormProps, type FormInstance } from 'antdv-next'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { record } = defineProps<{
  record?: Api.Setting.User
}>()

const emit = defineEmits<{
  success: []
}>()

const formData = ref<Recordable>({
  username: '',
  status: 1,
  roleIds: [],
})

const formRef = useTemplateRef<FormInstance>('formRef')
const rules: NonNullable<FormProps['rules']> = {
  username: [{ required: true, message: '请输入账户名', trigger: ['blur', 'change'] }],
  password: [{ required: true, message: '请输入密码', trigger: ['blur', 'change'] }],
  confirmPassword: [{ required: true, message: '请输入确认密码', trigger: ['blur', 'change'] }],
  roleIds: [{ required: true, type: 'array', message: '请绑定角色', trigger: ['blur', 'change'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

const roleList = ref<Api.Setting.Role[]>([])

async function getRoleList() {
  const [err, data] = await to(roleListEnabledApi())
  if (err) {
    roleList.value = []
    return
  }
  roleList.value = data
}

getRoleList()

function handleOpen() {
  if (record) {
    getDetail()
  }
}

async function getDetail() {
  const [err, res] = await to(userDetailApi(record!.id))
  if (err) return
  formData.value = res
}

function handleClose() {
  for (const key in formData.value) {
    formData.value[key] = null
  }
}

const loading = ref(false)
async function handleSubmit() {
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const raw = unref(formData)
  const [err] = await to(
    record
      ? userEditApi(raw as Api.Setting.User)
      : userAddApi({
          username: raw.username,
          password: raw.password,
          status: raw.status,
          roleIds: raw.roleIds,
        }),
  )
  loading.value = false
  if (err) return
  window.$message?.success(`${record ? '编辑' : '新增'}成功`)
  emit('success')
  show.value = false
  return true
}
</script>

<style scoped></style>
