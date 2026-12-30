<template>
  <ACard>
    <AForm layout="inline" size="small" class="flex flex-wrap gap-y-2">
      <AFormItem label="模块分组">
        <AInput v-model:value="searchForm.group" placeholder="请输入分组" allow-clear @press-enter="handleSearch" />
      </AFormItem>
      <AFormItem label="接口名称">
        <AInput v-model:value="searchForm.name" placeholder="请输入接口名称" allow-clear @press-enter="handleSearch" />
      </AFormItem>
      <AFormItem label="请求方法">
        <ASelect
          v-model:value="searchForm.method"
          :options="methodOptions"
          placeholder="全部"
          allow-clear
          class="w-[120px]"
        />
      </AFormItem>
      <AFormItem label="路由">
        <AInput v-model:value="searchForm.path" placeholder="请输入路由" allow-clear @press-enter="handleSearch" />
      </AFormItem>
      <AFormItem label="状态">
        <ASelect
          v-model:value="searchForm.status"
          :options="statusOptions"
          placeholder="全部"
          allow-clear
          class="w-[110px]"
        />
      </AFormItem>
      <AFormItem>
        <ASpace>
          <AButton type="primary" @click="handleSearch">查询</AButton>
          <AButton @click="handleReset">重置</AButton>
        </ASpace>
      </AFormItem>
    </AForm>

    <ATable
      class="mt-4"
      :columns
      :data-source="tableData"
      row-key="id"
      :loading
      :pagination
      :scroll="{ x: 760 }"
    ></ATable>
  </ACard>
</template>

<script setup lang="tsx">
import { Tag, type TableProps, type TagProps } from 'antdv-next'
import { apiPageListApi } from '@/api/setting/api'
import { to } from 'await-to-js'

definePage({
  meta: {
    title: '接口列表',
    hideInMenu: true,
    activeMenu: '/setting/api',
  },
})

const METHOD_TAG_COLOR: Record<string, TagProps['color']> = {
  GET: 'processing',
  POST: 'success',
  PUT: 'warning',
  PATCH: 'warning',
  DELETE: 'error',
}

const methodOptions = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'PATCH', value: 'PATCH' },
  { label: 'DELETE', value: 'DELETE' },
]

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
]

const searchForm = reactive<{
  group: string
  name: string
  method: string | undefined
  path: string
  status: Api.Common.EnableStatus | undefined
}>({
  group: '',
  name: '',
  method: undefined,
  path: '',
  status: undefined,
})

const loading = ref(false)
const tableData = ref<Api.Setting.ApiItem[]>([])
const columns: NonNullable<TableProps<Api.Setting.ApiItem>['columns']> = [
  {
    title: 'id',
    key: 'id',
    dataIndex: 'id',
    width: 80,
  },
  {
    title: '模块分组',
    key: 'group',
    dataIndex: 'group',
    width: 120,
    render(_, row) {
      return <Tag variant="filled">{row.group}</Tag>
    },
  },
  {
    title: '接口名称',
    key: 'name',
    dataIndex: 'name',
  },
  {
    title: '请求方法',
    key: 'method',
    dataIndex: 'method',
    width: 110,
    render(_, row) {
      const method = (row.method || 'POST').toUpperCase()
      return (
        <Tag variant="filled" color={METHOD_TAG_COLOR[method] ?? 'default'}>
          {method}
        </Tag>
      )
    },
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
    width: 100,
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
  const params: Api.Common.PageDTO = {
    current: pagination.current,
    size: pagination.pageSize,
  }
  if (searchForm.group.trim()) params.group = searchForm.group.trim()
  if (searchForm.name.trim()) params.name = searchForm.name.trim()
  if (searchForm.method) params.method = searchForm.method
  if (searchForm.path.trim()) params.path = searchForm.path.trim()
  if (searchForm.status !== undefined) params.status = searchForm.status

  const [err, data] = await to(apiPageListApi(params))
  loading.value = false
  if (err) {
    tableData.value = []
    return
  }
  tableData.value = data.records
  pagination.total = data.total
}

function handleSearch() {
  pagination.current = 1
  getPageList()
}

function handleReset() {
  searchForm.group = ''
  searchForm.name = ''
  searchForm.method = undefined
  searchForm.path = ''
  searchForm.status = undefined
  pagination.current = 1
  getPageList()
}

getPageList()
</script>

<style scoped></style>
