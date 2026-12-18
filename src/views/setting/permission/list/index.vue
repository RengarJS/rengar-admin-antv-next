<template>
  <ACard>
    <ATable
      class="mt-4"
      :columns
      :data-source="tableData"
      row-key="id"
      :loading
      :pagination
      :scroll="{ x: 620 }"
    ></ATable>
  </ACard>
</template>

<script setup lang="tsx">
import { Tag, type TableProps } from 'antdv-next'
import { permissionPageListApi } from '@/api/setting/permission'
import { to } from 'await-to-js'

definePage({
  meta: {
    title: '权限列表',
    hideInMenu: true,
    activeMenu: '/setting/permission',
  },
})

const loading = ref(false)
const tableData = ref<Api.Setting.Permission[]>([])
const columns: NonNullable<TableProps<Api.Setting.Permission>['columns']> = [
  {
    title: 'id',
    key: 'id',
    dataIndex: 'id',
    width: 120,
  },
  {
    title: '权限名',
    key: 'name',
    dataIndex: 'name',
  },
  {
    title: '路由',
    key: 'path',
    dataIndex: 'path',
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
    permissionPageListApi({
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
</script>

<style scoped></style>
