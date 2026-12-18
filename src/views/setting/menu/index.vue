<template>
  <div>
    <div class="menu-grid grid gap-4">
      <div class="min-w-0">
        <ASpin :spinning="menuLoading">
          <ACard title="菜单管理" size="small">
            <template #extra>
              <AButton v-role="'btn0001'" type="primary" size="small" @click="handleAddMenu(1)">添加顶级菜单</AButton>
            </template>

            <div class="my-4">
              <AInput v-model:value="pattern" placeholder="搜索菜单" />
            </div>

            <ATree
              :selected-keys="selectedKeys"
              v-model:expanded-keys="expandedKeys"
              :tree-data="menuTree"
              :field-names="{ title: 'name', key: 'id', children: 'children' }"
              block-node
              :filter-ant-tree-node="filterNode"
              @select="handleSelect"
            >
              <template #titleRender="node">
                <div class="flex items-center justify-between gap-2">
                  <span>{{ node.name }}</span>
                  <ASpace>
                    <span class="text-sm text-primary">{{ node.code }}</span>
                    <div
                      class="i-tabler:copy cursor-pointer text-base text-primary"
                      @click.stop="handleCopy(node.code)"
                    />
                  </ASpace>
                </div>
              </template>
            </ATree>
          </ACard>
        </ASpin>
      </div>

      <div class="min-w-0">
        <ACard size="small" :title="currentMenu?.name">
          <AAlert v-if="!currentMenu" title="温馨提示" description="点击菜单开始" type="info" />
          <template v-if="currentMenu" #extra>
            <ASpace>
              <AButton v-role="'btn0002'" type="primary" ghost size="small" @click="handleAddMenu(2)"
                >添加子菜单</AButton
              >
              <AButton v-role="'btn0003'" danger type="primary" ghost size="small" @click="handleRemoveMenu"
                >删除</AButton
              >
            </ASpace>
          </template>

          <AForm
            :validate-trigger="['change', 'blur']"
            v-if="currentMenu"
            ref="formRef"
            :model="formData"
            :rules
            class="my-4"
            size="small"
            layout="horizontal"
            :label-col="{ flex: '90px' }"
          >
            <AFormItem label="菜单名称" name="name">
              <AInput v-model:value="formData.name" placeholder="菜单名称" />
            </AFormItem>
            <AFormItem label="菜单code" name="code">
              <div class="w-full flex items-center gap-4">
                <AInput v-model:value="formData.code" disabled placeholder="菜单code" class="flex-1" />
                <div
                  class="i-tabler:copy cursor-pointer text-base text-primary"
                  @click="handleCopy(formData.code)"
                ></div>
              </div>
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

            <AFormItem>
              <div class="w-full flex-center">
                <AButton
                  v-role="'btn0004'"
                  :loading="menuEditLoading"
                  type="primary"
                  html-type="submit"
                  size="small"
                  @click="handleSubmit"
                  >保存
                </AButton>
              </div>
            </AFormItem>
          </AForm>
        </ACard>
      </div>

      <div class="min-w-0">
        <ACard size="small" title="按钮管理">
          <AAlert v-if="!currentMenu" title="温馨提示" description="点击菜单开始" type="info" />
          <template v-if="currentMenu" #extra>
            <ASpace>
              <AButton v-role="'btn0006'" type="primary" ghost size="small" @click="handleButtonAdd">添加按钮</AButton>
            </ASpace>
          </template>

          <ATable
            v-if="currentMenu"
            size="small"
            class="mt-4"
            :columns
            :data-source="buttonList"
            row-key="id"
            :pagination="false"
            :loading="buttonLoading"
          >
          </ATable>
        </ACard>
      </div>
    </div>

    <MenuAddModal v-model:show="showMemuModal" :type="addType" :parent="currentMenu" @success="getMenuTree" />
    <ButtonAddModal
      v-model:show="showButtonModal"
      :parent="currentMenu"
      :current-button="currentButton"
      @success="getButtonList"
    />
  </div>
</template>

<script setup lang="tsx">
import { menuTreeApi, menuEditApi, menuDeleteApi, buttonListApi } from '@/api/setting/menu'
import { Button, Space, Tag, type TreeProps, type FormProps, type FormInstance, type TableProps } from 'antdv-next'
import { withModifiers } from 'vue'
import { useClipboard } from '@vueuse/core'
import { to } from 'await-to-js'
import { cloneDeep } from 'es-toolkit'
import { getMenuSearchExpansion } from '@/utils/menu-tree'
import MenuAddModal from './components/MenuAddModal.vue'
import ButtonAddModal from './components/ButtonAddModal.vue'

definePage({
  meta: {
    title: '菜单设置',
    order: 1,
    roles: 'menu0002',
  },
})

const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const selectedKeys = ref<number[]>([])

const formData = ref<Api.Setting.Menu | Recordable>({})
const currentMenu = ref<Api.Setting.Menu>()

async function getMenuTree() {
  menuLoading.value = true
  const [err, data] = await to(menuTreeApi())
  menuLoading.value = false
  if (err) return
  menuTree.value = data
}
getMenuTree()

const { copy } = useClipboard()
async function handleCopy(text: string) {
  const [err] = await to(copy(text))
  if (err) {
    window.$message?.error('复制失败')
  } else {
    window.$message?.success('复制成功')
  }
}

const pattern = ref('')
const expandedKeys = ref<(string | number)[]>([])

watch([pattern, menuTree], ([keyword, nodes]) => {
  if (keyword) expandedKeys.value = getMenuSearchExpansion(nodes, keyword)
})

const filterNode: NonNullable<TreeProps['filterAntTreeNode']> = (node) =>
  !!pattern.value && String(node.name).toLowerCase().includes(pattern.value.toLowerCase())

const handleSelect: NonNullable<TreeProps<Api.Setting.MenuTree>['onSelect']> = (keys, { selectedNodes }) => {
  selectedKeys.value = keys.map(Number)
  const option = selectedNodes[0]
  currentMenu.value = option
  formData.value = option ? cloneDeep(option) : {}
}

function resetTreeSelect() {
  currentMenu.value = undefined
  selectedKeys.value = []
}

const showMemuModal = ref(false)
const addType = ref<1 | 2>(1)
function handleAddMenu(type: 1 | 2) {
  addType.value = type
  showMemuModal.value = true
}

const formRef = useTemplateRef<FormInstance>('formRef')
const rules: NonNullable<FormProps['rules']> = {
  name: [{ required: true, message: '请输入菜单名称', trigger: ['blur', 'change'] }],
  sort: [{ required: true, message: '请输入排序', type: 'number', trigger: ['blur', 'change'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

const menuEditLoading = ref(false)
async function handleSubmit() {
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return
  menuEditLoading.value = true
  const [err] = await to(menuEditApi(formData.value as Api.Setting.Menu))
  menuEditLoading.value = false
  if (err) return
  window.$message?.success('保存成功')
  getMenuTree()
}

function handleRemoveMenu() {
  window.$modal.confirm({
    title: '温馨提示',
    content: `确定要删除“${currentMenu.value?.name}”吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      const [err] = await to(menuDeleteApi(currentMenu.value!.id))
      if (err) throw err
      window.$message.success('删除成功')
      getMenuTree()
      resetTreeSelect()
    },
  })
}

const showButtonModal = ref(false)
const currentButton = ref<Api.Setting.Menu>()
const buttonList = ref<Api.Setting.Menu[]>([])

const columns: NonNullable<TableProps<Api.Setting.Menu>['columns']> = [
  {
    title: '按钮名称',
    key: 'name',
    dataIndex: 'name',
  },
  {
    title: '按钮code',
    key: 'code',
    dataIndex: 'code',
    render(_, row) {
      return (
        <Space align="center">
          <span class="text-sm text-primary">{row.code}</span>
          <div
            class="i-tabler:copy cursor-pointer text-base text-primary"
            onClick={withModifiers(() => {
              handleCopy(row.code)
            }, ['stop'])}
          ></div>
        </Space>
      )
    },
  },
  {
    title: '排序',
    key: 'sort',
    dataIndex: 'sort',
  },
  {
    title: '状态',
    key: 'status',
    dataIndex: 'status',
    render(_, row) {
      return <Tag color={row.status === 1 ? 'success' : 'error'}>{row.status === 1 ? '启用' : '禁用'}</Tag>
    },
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    render(_, row) {
      return (
        <Space>
          <Button v-role={'btn0007'} type="link" size="small" onClick={() => handleButtonEdit(row)}>
            编辑
          </Button>
          <Button v-role={'btn0008'} danger type="link" size="small" onClick={() => handleButtonDelete(row)}>
            删除
          </Button>
        </Space>
      )
    },
  },
]

const buttonLoading = ref(false)
async function getButtonList() {
  buttonLoading.value = true
  const [err, data] = await to(buttonListApi(currentMenu.value!.id))
  buttonLoading.value = false
  if (err) {
    buttonList.value = []
    return
  }
  buttonList.value = data
}
function handleButtonAdd() {
  currentButton.value = undefined
  showButtonModal.value = true
}

watch(currentMenu, (val) => {
  if (!val) return
  getButtonList()
})

function handleButtonEdit(data: Api.Setting.Menu) {
  currentButton.value = data
  showButtonModal.value = true
}

function handleButtonDelete(data: Api.Setting.Menu) {
  window.$modal.confirm({
    title: '温馨提示',
    content: `确定要删除“${data.name}”吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      const [err] = await to(menuDeleteApi(data.id))
      if (err) throw err
      window.$message.success('删除成功')
      getButtonList()
    },
  })
}
</script>

<style scoped>
.menu-grid {
  grid-template-columns: minmax(0, 1fr);
}
@media (min-width: 800px) {
  .menu-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 1200px) {
  .menu-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
