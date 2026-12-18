<template>
  <div class="max-w-[600px]">
    <ASpin :spinning="menuLoading">
      <ACard title="菜单管理" size="small">
        <template #extra>
          <AButton v-role="'btn0014'" type="primary" :loading="saveLoading" :disabled="menuLoading" @click="handleSave">
            保存
          </AButton>
        </template>

        <div class="my-4">
          <AInput v-model:value="pattern" placeholder="搜索菜单" />
        </div>

        <ATree
          :checked-keys="checkedKeys"
          v-model:expanded-keys="expandedKeys"
          :tree-data="menuTree"
          :field-names="{ title: 'name', key: 'id', children: 'children' }"
          :filter-ant-tree-node="filterNode"
          checkable
          block-node
          @update:checked-keys="(keys) => (checkedKeys = keys.map(Number))"
        />
      </ACard>
    </ASpin>
  </div>
</template>

<script setup lang="tsx">
import { menuButtonEnabledTreeApi } from '@/api/setting/menu'
import { roleConfigApi, roleConfigDetailApi } from '@/api/setting/role'
import { to } from 'await-to-js'
import { ref } from 'vue'
import type { TreeProps } from 'antdv-next'
import { getMenuSearchExpansion, getSelectedMenuIds } from '@/utils/menu-tree'

definePage({
  meta: {
    title: '角色配置',
    hideInMenu: true,
    activeMenu: '/setting/role',
    roles: 'menu0007',
  },
})

// ====== Props & Refs ======
const route = useRoute<'/setting/role/config/[id]'>()
const id = Number(route.params.id)
const checkedKeys = ref<number[]>([])
const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const saveLoading = ref(false)
const pattern = ref('')
const expandedKeys = ref<(string | number)[]>([])

watch([pattern, menuTree], ([keyword, nodes]) => {
  if (keyword) expandedKeys.value = getMenuSearchExpansion(nodes, keyword)
})

const filterNode: NonNullable<TreeProps['filterAntTreeNode']> = (node) =>
  !!pattern.value && String(node.name).toLowerCase().includes(pattern.value.toLowerCase())

// ====== 工具函数：从原始 ID 列表中提取「叶子节点 ID」======
function extractLeafIds(nodes: Api.Setting.MenuTree[], rawIdSet: Set<number>): number[] {
  const leafIds: number[] = []

  function traverse(node: Api.Setting.MenuTree) {
    // 判断是否为叶子节点：没有 children 或 children 为空
    const isLeaf = !node.children || node.children.length === 0

    if (isLeaf) {
      if (rawIdSet.has(node.id)) {
        leafIds.push(node.id)
      }
    } else {
      // 非叶子节点：即使它在 rawIdSet 中，也不作为“权限节点”保留（仅用于 UI 分组）
      node.children!.forEach(traverse)
    }
  }

  nodes.forEach(traverse)
  return leafIds
}

// ====== 加载菜单树 + 角色已分配菜单 ======
async function getMenuTree() {
  menuLoading.value = true
  const [err, tree] = await to(menuButtonEnabledTreeApi())
  const [detailErr, menuIds] = await to(roleConfigDetailApi(id))
  menuLoading.value = false

  if (err || detailErr) return

  menuTree.value = tree

  // 以叶子权限初始化，让树组件计算父节点的全选和半选状态。
  checkedKeys.value = extractLeafIds(tree, new Set(menuIds))
}

getMenuTree()

// ====== 保存逻辑：直接提交当前 checkedKeys（含父子）======
async function handleSave() {
  saveLoading.value = true
  const [err] = await to(
    roleConfigApi({
      id,
      menuIds: getSelectedMenuIds(menuTree.value, checkedKeys.value),
    }),
  )

  saveLoading.value = false
  if (err) return
  window.$message.success('保存成功')
}
</script>

<style scoped></style>
