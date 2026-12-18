<template>
  <AModal
    v-model:open="show"
    :title="type === 1 ? '添加顶级菜单' : '添加子菜单'"
    ok-text="确定"
    cancel-text="取消"
    :confirm-loading="loading"
    destroy-on-hidden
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
      <AFormItem v-if="type === 2" label="上级菜单">
        <AInput :value="parent?.name" disabled />
      </AFormItem>

      <AFormItem label="菜单名称" name="name">
        <AInput v-model:value="formData.name" placeholder="菜单名称" />
      </AFormItem>

      <AFormItem label="排序" name="sort">
        <AInputNumber v-model:value="formData.sort" :min="1" :precision="0" placeholder="序号" />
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
import { menuAddApi } from '@/api/setting/menu'
import { type FormProps, type FormInstance } from 'antdv-next'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { parent, type } = defineProps<{
  type: 1 | 2
  parent?: Api.Setting.Menu
}>()

const emit = defineEmits<{
  success: []
}>()

const formData = ref<Recordable>({
  type: 1,
})

const formRef = useTemplateRef<FormInstance>('formRef')
const rules: NonNullable<FormProps['rules']> = {
  name: [{ required: true, message: '请输入菜单名称', trigger: ['blur', 'change'] }],
  sort: [{ required: true, message: '请输入排序', type: 'number', trigger: ['blur', 'change'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

const loading = ref(false)
async function handleSubmit() {
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const [err] = await to(
    menuAddApi({
      ...unref(formData as unknown as Api.Setting.Menu),
      parentId: type === 1 ? 0 : parent!.id,
    }),
  )
  loading.value = false
  if (err) return false
  window.$message?.success('新增成功')
  emit('success')
  show.value = false
  return true
}

function handleClose() {
  for (const key in formData.value) {
    formData.value[key] = null
  }
  formData.value.type = 1
}
</script>

<style scoped></style>
