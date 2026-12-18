<template>
  <ACard>
    <AButton v-role="'btn0016'" type="primary" @click="handleAdd"> 新增用户</AButton>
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
    <PasswordModal v-model:show="showPasswordModal" :record />
  </ACard>
</template>

<script setup lang="tsx">
import { Button, Space, Tag, type TableProps } from 'antdv-next'
import { userPageListApi, userDeleteApi } from '@/api/setting/user'
import { to } from 'await-to-js'
import AddOrEditModal from './components/AddOrEditModal.vue'
import PasswordModal from './components/PasswordModal.vue'

definePage({
  meta: {
    title: '用户管理',
    roles: 'menu0004',
    order: 3,
  },
})

const loading = ref(false)
const tableData = ref<Api.Setting.User[]>([])
const columns: NonNullable<TableProps<Api.Setting.User>['columns']> = [
  {
    title: 'id',
    key: 'id',
    dataIndex: 'id',
    width: 120,
  },
  {
    title: '账户名',
    key: 'username',
    dataIndex: 'username',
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
          <Button v-role={'btn0017'} type="primary" onClick={() => handleEdit(row)}>
            编辑
          </Button>
          <Button v-role={'btn0019'} type="primary" onClick={() => handlePassword(row)}>
            修改密码
          </Button>
          <Button v-role={'btn0018'} danger type="primary" onClick={() => handleDelete(row)}>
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
    userPageListApi({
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
const record = ref<Api.Setting.User>()

function handleAdd() {
  record.value = undefined
  showModal.value = true
}

function handleEdit(row: Api.Setting.User) {
  record.value = row
  showModal.value = true
}

function handleDelete(data: Api.Setting.User) {
  window.$modal.confirm({
    title: '温馨提示',
    content: `确定要删除“${data.username}”吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      const [err] = await to(userDeleteApi(data.id))
      if (err) throw err
      window.$message.success('删除成功')
      getPageList()
    },
  })
}

const showPasswordModal = ref(false)
function handlePassword(data: Api.Setting.User) {
  record.value = data
  showPasswordModal.value = true
}
</script>

<style scoped></style>
