<template>
  <AModal
    v-model:open="show"
    :title="record ? '编辑角色' : '新增角色'"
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
      <AFormItem label="角色名称" name="name">
        <AInput v-model:value="formData.name" placeholder="角色名称" />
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
import { roleAddApi, roleEditApi } from '@/api/setting/role'
import { type FormProps, type FormInstance } from 'antdv-next'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { record } = defineProps<{
  record?: Api.Setting.Role
}>()

const emit = defineEmits<{
  success: []
}>()

const formData = ref<Api.Setting.Role>({
  id: 0,
  name: '',
  status: 1,
})

const formRef = useTemplateRef<FormInstance>('formRef')
const rules: NonNullable<FormProps['rules']> = {
  name: [{ required: true, message: '请输入角色名称', trigger: ['blur', 'change'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

function handleOpen() {
  if (record) {
    formData.value = record
  }
}

function handleClose() {
  formData.value = {
    id: 0,
    name: '',
    status: 1,
  }
}

const loading = ref(false)
async function handleSubmit() {
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const [err] = await to(record ? roleEditApi(unref(formData)) : roleAddApi(unref(formData)))
  loading.value = false
  if (err) return false
  window.$message?.success(`${record ? '编辑' : '新增'}成功`)
  emit('success')
  show.value = false
  return true
}
</script>

<style scoped></style>
