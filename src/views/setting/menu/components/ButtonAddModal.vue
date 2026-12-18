<template>
  <AModal
    v-model:open="show"
    :title="parent ? '添加按钮' : '编辑按钮'"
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
      :rules="rules"
      class="my-8"
      size="small"
      layout="horizontal"
      :label-col="{ flex: '90px' }"
    >
      <AFormItem v-if="parent" label="上级菜单">
        <AInput :value="parent?.name" disabled />
      </AFormItem>

      <AFormItem label="按钮名称" name="name">
        <AInput v-model:value="formData.name" placeholder="按钮名称" />
      </AFormItem>

      <AFormItem label="排序" name="sort">
        <AInputNumber v-model:value="formData.sort" :min="1" :precision="0" placeholder="排序" />
      </AFormItem>

      <AFormItem label="状态" name="status">
        <ARadioGroup v-model:value="formData.status">
          <ARadio :value="1">启用</ARadio>
          <ARadio :value="0">禁用</ARadio>
        </ARadioGroup>
      </AFormItem>

      <AFormItem label="权限">
        <ASelect
          v-model:value="formData.permissionId"
          allow-clear
          :options="permissionOptions"
          :field-names="{ label: 'path', value: 'id' }"
          show-search
          option-filter-prop="path"
        ></ASelect>
      </AFormItem>
    </AForm>
  </AModal>
</template>

<script setup lang="tsx">
import { menuAddApi, menuEditApi, menuDetailApi } from '@/api/setting/menu'
import { permissionEnabledListApi } from '@/api/setting/permission'

import { type FormProps, type FormInstance } from 'antdv-next'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { parent, currentButton } = defineProps<{
  parent?: Api.Setting.Menu
  currentButton?: Api.Setting.Menu
}>()

const emit = defineEmits<{
  success: []
}>()

const permissionOptions = ref<Recordable[]>([])
async function getPermissionOptions() {
  const [err, res] = await to(permissionEnabledListApi())
  if (err) return
  permissionOptions.value = res ?? []
}
getPermissionOptions()

const formData = ref<Recordable>({
  type: 2,
})

watch(show, (val) => {
  if (val && currentButton) {
    getDetail()
  }
})

async function getDetail() {
  const [err, res] = await to(menuDetailApi(currentButton!.id))
  if (err) return
  formData.value = res
}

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
    currentButton
      ? menuEditApi(formData.value as Api.Setting.Menu)
      : menuAddApi({
          ...(formData.value as Api.Setting.Menu),
          parentId: parent!.id,
        }),
  )
  loading.value = false
  if (err) return false
  window.$message?.success(`${parent ? '新增' : '编辑'}成功`)
  emit('success')
  show.value = false
  return true
}

function handleClose() {
  for (const key in formData.value) {
    formData.value[key] = null
  }
  formData.value.type = 2
}
</script>

<style scoped></style>
