<template>
  <ACard>
    <AButton v-role="'btn0011'" type="primary" @click="handleAdd"> 新增角色 </AButton>
    <ATable
      class="mt-4"
      :columns
      :data-source="tableData"
      row-key="id"
      :loading
      :pagination
      :scroll="{ x: 620 }"
    ></ATable>
    <AddOrEditModal v-model:show="showModal" :record @success="getPageList" />
  </ACard>
</template>

<script setup lang="tsx">
import { Button, Space, Tag, type TableProps } from 'antdv-next'
import { rolePageListApi, roleDeleteApi } from '@/api/setting/role'
import { to } from 'await-to-js'
import AddOrEditModal from './components/AddOrEditModal.vue'
import { useRouterHook } from '@/hooks/router'

definePage({
  meta: {
    title: '角色列表',
    hideInMenu: true,
    activeMenu: '/setting/role',
    roles: 'menu0006',
  },
})

const loading = ref(false)
const tableData = ref<Api.Setting.Role[]>([])

const columns: NonNullable<TableProps<Api.Setting.Role>['columns']> = [
  {
    title: 'id',
    key: 'id',
    dataIndex: 'id',
    width: 120,
  },
  {
    title: '角色名称',
    key: 'name',
    dataIndex: 'name',
  },
  {
    title: '状态',
    key: 'status',
    dataIndex: 'status',
    width: 120,
    render(_, row) {
      return <Tag color={row.status === 1 ? 'success' : 'error'}>{row.status === 1 ? '启用' : '禁用'}</Tag>
    },
  },
  {
    title: '操作',
    key: 'operation',
    width: 260,
    fixed: 'right',
    render(_, row) {
      return (
        <Space>
          <Button v-role={'btn0012'} type="primary" onClick={() => handleEdit(row)}>
            编辑
          </Button>
          <Button v-role={'btn0014'} type="primary" onClick={() => handleConfigPermmsion(row)}>
            权限配置
          </Button>
          <Button v-role={'btn0013'} danger type="primary" onClick={() => handleDelete(row)}>
            删除
          </Button>
        </Space>
      )
    },
  },
]

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: false,
  onChange: (page: number) => {
    pagination.current = page
    getPageList()
  },
})

async function getPageList() {
  loading.value = true
  const [err, data] = await to(
    rolePageListApi({
      current: pagination.current,
      size: pagination.pageSize,
    }),
  )
  loading.value = false
  if (err) {
    tableData.value = []
    return
  }
  tableData.value = data.records
  pagination.total = data.total
}

getPageList()

const showModal = ref(false)
const record = ref<Api.Setting.Role>()

function handleAdd() {
  record.value = undefined
  showModal.value = true
}

function handleEdit(row: Api.Setting.Role) {
  record.value = row
  showModal.value = true
}

function handleDelete(data: Api.Setting.Role) {
  window.$modal.confirm({
    title: '温馨提示',
    content: `确定要删除“${data.name}”吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      const [err] = await to(roleDeleteApi(data.id))
      if (err) throw err
      window.$message.success('删除成功')
      getPageList()
    },
  })
}

const { routerPushByName } = useRouterHook()
function handleConfigPermmsion(row: Api.Setting.Role) {
  routerPushByName('/setting/role/config/[id]', {
    params: {
      id: row.id,
    },
  })
}
</script>

<style scoped></style>
