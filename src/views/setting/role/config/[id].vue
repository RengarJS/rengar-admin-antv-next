<template>
  <div class="max-w-[900px]">
    <ACard title="角色配置" size="small">
      <ATabs v-model:active-key="activeTab" animated>
        <ATabPane key="menu" tab="菜单配置">
          <ASpin :spinning="menuLoading">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <AInput v-model:value="menuPattern" placeholder="搜索菜单或按钮" allow-clear class="max-w-[320px]" />
              <AButton
                v-role="'btn0014'"
                type="primary"
                :loading="saveMenuLoading"
                :disabled="menuLoading"
                @click="handleSaveMenu"
              >
                保存菜单配置
              </AButton>
            </div>

            <ATree
              :checked-keys="checkedMenuKeys"
              v-model:expanded-keys="menuExpandedKeys"
              :tree-data="menuTree"
              :field-names="{ title: 'name', key: 'id', children: 'children' }"
              :filter-ant-tree-node="filterMenuNode"
              checkable
              block-node
              :selectable="false"
              @update:checked-keys="(keys) => (checkedMenuKeys = keys.map(Number))"
            />
          </ASpin>
        </ATabPane>

        <ATabPane key="api" tab="接口配置">
          <ASpin :spinning="apiLoading">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <AInput
                v-model:value="apiPattern"
                placeholder="搜索分组、接口名称、路径或方法"
                allow-clear
                class="max-w-[320px]"
              />
              <ASpace>
                <AButton size="small" :disabled="apiLoading" @click="handleSelectAllApis">全选</AButton>
                <AButton size="small" :disabled="apiLoading" @click="handleClearAllApis">清空</AButton>
                <AButton
                  v-role="'btn0014'"
                  type="primary"
                  :loading="saveApiLoading"
                  :disabled="apiLoading"
                  @click="handleSaveApi"
                >
                  保存接口配置
                </AButton>
              </ASpace>
            </div>

            <ATree
              v-if="filteredApiTree.length"
              :checked-keys="visibleCheckedApiKeys"
              v-model:expanded-keys="apiExpandedKeys"
              :tree-data="filteredApiTree"
              checkable
              block-node
              :selectable="false"
              @update:checked-keys="handleApiCheckedKeysUpdate"
            >
              <template #titleRender="node">
                <span v-if="node.isGroup" class="font-medium">{{ node.title }}</span>
                <div v-else class="flex flex-wrap items-center gap-2 py-0.5">
                  <ATag variant="filled" :color="METHOD_TAG_COLOR[node.method ?? 'POST'] ?? 'default'" class="m-0!">
                    {{ node.method ?? 'POST' }}
                  </ATag>
                  <span>{{ node.name }}</span>
                  <ATypographyText type="secondary" class="text-xs font-mono">
                    {{ node.path }}
                  </ATypographyText>
                </div>
              </template>
            </ATree>
            <AEmpty v-else-if="!apiLoading" description="暂无匹配接口" />
          </ASpin>
        </ATabPane>
      </ATabs>
    </ACard>
  </div>
</template>

<script setup lang="ts">
import { apiEnabledListApi } from '@/api/setting/api'
import { menuButtonEnabledTreeApi } from '@/api/setting/menu'
import { roleApiConfigApi, roleApiConfigDetailApi, roleConfigApi, roleConfigDetailApi } from '@/api/setting/role'
import { getMenuSearchExpansion, getSelectedMenuIds } from '@/utils/menu-tree'
import type { TagProps, TreeProps } from 'antdv-next'
import { to } from 'await-to-js'

definePage({
  meta: {
    title: '角色配置',
    hideInMenu: true,
    activeMenu: '/setting/role',
    roles: 'menu0007',
  },
})

interface ApiTreeNode {
  key: string
  title: string
  isGroup: boolean
  groupName?: string
  method?: string
  path?: string
  name?: string
  children?: ApiTreeNode[]
}

const METHOD_TAG_COLOR: Record<string, TagProps['color']> = {
  GET: 'processing',
  POST: 'success',
  PUT: 'warning',
  PATCH: 'warning',
  DELETE: 'error',
}

const GROUP_KEY_PREFIX = 'group:'

function buildApiKey(method: string, path: string): string {
  return `${method.toUpperCase()}:${path}`
}

function parseApiKey(key: string): Api.Setting.RoleApiItem | null {
  if (key.startsWith(GROUP_KEY_PREFIX)) return null
  const sepIndex = key.indexOf(':')
  if (sepIndex <= 0) return null
  return {
    method: key.slice(0, sepIndex),
    path: key.slice(sepIndex + 1),
  }
}

const route = useRoute<'/setting/role/config/[id]'>()
const id = Number(route.params.id)
const activeTab = ref('menu')

// ====== 菜单配置（仅控制前端菜单与按钮显隐）======
const checkedMenuKeys = ref<number[]>([])
const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const saveMenuLoading = ref(false)
const menuPattern = ref('')
const menuExpandedKeys = ref<(string | number)[]>([])

watch([menuPattern, menuTree], ([keyword, nodes]) => {
  if (keyword) menuExpandedKeys.value = getMenuSearchExpansion(nodes, keyword)
})

const filterMenuNode: NonNullable<TreeProps['filterAntTreeNode']> = (node) =>
  !!menuPattern.value && String(node.name).toLowerCase().includes(menuPattern.value.toLowerCase())

function extractLeafIds(nodes: Api.Setting.MenuTree[], rawIdSet: Set<number>): number[] {
  const leafIds: number[] = []

  function traverse(node: Api.Setting.MenuTree) {
    const isLeaf = !node.children || node.children.length === 0
    if (isLeaf) {
      if (rawIdSet.has(node.id)) {
        leafIds.push(node.id)
      }
    } else {
      node.children!.forEach(traverse)
    }
  }

  nodes.forEach(traverse)
  return leafIds
}

async function getMenuTree() {
  menuLoading.value = true
  const [err, tree] = await to(menuButtonEnabledTreeApi())
  const [detailErr, menuIds] = await to(roleConfigDetailApi(id))
  menuLoading.value = false

  if (err || detailErr) return

  menuTree.value = tree
  checkedMenuKeys.value = extractLeafIds(tree, new Set(menuIds))
}

async function handleSaveMenu() {
  saveMenuLoading.value = true
  const [err] = await to(
    roleConfigApi({
      id,
      menuIds: getSelectedMenuIds(menuTree.value, checkedMenuKeys.value),
    }),
  )

  saveMenuLoading.value = false
  if (err) return
  window.$message.success('菜单配置保存成功')
}

// ====== 接口配置（按 method + path 绑定后端接口）======
const apiLoading = ref(false)
const saveApiLoading = ref(false)
const apiPattern = ref('')
const apiTree = ref<ApiTreeNode[]>([])
const apiExpandedKeys = ref<(string | number)[]>([])
const allApiLeafKeys = ref<string[]>([])
const checkedApiKeys = ref<string[]>([])

function buildApiTree(apis: Api.Setting.ApiItem[]): ApiTreeNode[] {
  const groupMap = new Map<string, Api.Setting.ApiItem[]>()
  for (const item of apis) {
    const groupName = item.group || '默认分组'
    const list = groupMap.get(groupName) ?? []
    list.push(item)
    groupMap.set(groupName, list)
  }

  const nodes: ApiTreeNode[] = []
  for (const [groupName, items] of groupMap.entries()) {
    const children: ApiTreeNode[] = items.map((item) => {
      const method = (item.method || 'POST').toUpperCase()
      return {
        key: buildApiKey(method, item.path),
        title: `${item.name} ${method} ${item.path}`,
        isGroup: false,
        groupName,
        method,
        path: item.path,
        name: item.name,
      }
    })

    nodes.push({
      key: `${GROUP_KEY_PREFIX}${groupName}`,
      title: `${groupName}（${children.length}）`,
      isGroup: true,
      groupName,
      children,
    })
  }
  return nodes
}

const filteredApiTree = computed<ApiTreeNode[]>(() => {
  const keyword = apiPattern.value.trim().toLowerCase()
  if (!keyword) return apiTree.value

  const result: ApiTreeNode[] = []
  for (const group of apiTree.value) {
    const groupMatched = (group.groupName ?? '').toLowerCase().includes(keyword)
    if (groupMatched) {
      result.push(group)
      continue
    }
    const matchedChildren = (group.children ?? []).filter(
      (node) =>
        (node.name ?? '').toLowerCase().includes(keyword) ||
        (node.path ?? '').toLowerCase().includes(keyword) ||
        (node.method ?? '').toLowerCase().includes(keyword),
    )
    if (matchedChildren.length) {
      result.push({
        ...group,
        children: matchedChildren,
      })
    }
  }
  return result
})

watch(filteredApiTree, (nodes) => {
  if (apiPattern.value.trim()) {
    apiExpandedKeys.value = nodes.map((node) => node.key)
  }
})

const visibleApiLeafKeySet = computed(() => {
  const set = new Set<string>()
  for (const group of filteredApiTree.value) {
    for (const child of group.children ?? []) {
      set.add(child.key)
    }
  }
  return set
})

const visibleCheckedApiKeys = computed(() => checkedApiKeys.value.filter((key) => visibleApiLeafKeySet.value.has(key)))

function handleApiCheckedKeysUpdate(keys: (string | number)[]) {
  const nextVisibleLeafKeys = keys.map(String).filter((key) => parseApiKey(key) !== null)
  const preservedHiddenKeys = checkedApiKeys.value.filter((key) => !visibleApiLeafKeySet.value.has(key))
  checkedApiKeys.value = [...new Set([...preservedHiddenKeys, ...nextVisibleLeafKeys])]
}

async function getRoleApis() {
  apiLoading.value = true
  const [apiErr, apis] = await to(apiEnabledListApi())
  const [detailErr, assigned] = await to(roleApiConfigDetailApi(id))
  apiLoading.value = false

  if (apiErr || detailErr) return

  const enabledList = apis ?? []
  apiTree.value = buildApiTree(enabledList)
  apiExpandedKeys.value = apiTree.value.map((node) => node.key)

  const validKeySet = new Set(enabledList.map((item) => buildApiKey(item.method || 'POST', item.path)))
  allApiLeafKeys.value = Array.from(validKeySet)

  // 只勾选仍存在于启用列表里的叶子节点，让 ATree 自动计算分组的半选/全选态
  checkedApiKeys.value = (assigned ?? [])
    .map((item) => buildApiKey(item.method, item.path))
    .filter((key) => validKeySet.has(key))
}

function handleSelectAllApis() {
  checkedApiKeys.value = [...allApiLeafKeys.value]
}

function handleClearAllApis() {
  checkedApiKeys.value = []
}

async function handleSaveApi() {
  saveApiLoading.value = true
  const apis: Api.Setting.RoleApiItem[] = []
  for (const key of checkedApiKeys.value) {
    const parsed = parseApiKey(key)
    if (parsed) {
      apis.push(parsed)
    }
  }

  const [err] = await to(
    roleApiConfigApi({
      id,
      apis,
    }),
  )

  saveApiLoading.value = false
  if (err) return
  window.$message.success('接口配置保存成功')
}

getMenuTree()
getRoleApis()
</script>

<style scoped></style>
