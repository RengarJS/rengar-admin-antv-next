<template>
  <AMenu
    :selected-keys="value ? [value] : []"
    v-model:open-keys="openKeys"
    :mode="mode === 'horizontal' ? 'horizontal' : 'inline'"
    :items="menus"
    :theme="inverted ? 'dark' : appStore.theme"
    :inline-collapsed="mode !== 'horizontal' && collapsed"
    :inline-indent="20"
    @select="handleSelect"
    class="min-w-0"
  />
</template>

<script setup lang="tsx">
import type { MenuProps } from 'antdv-next'
import { RouterLink } from 'vue-router'
import type { MenuRoute } from '@/router/utils'
import MenuIcon from '@/components/MenuIcon/index.vue'
import { useAppStore } from '@/stores'

const appStore = useAppStore()

const emit = defineEmits<{
  change: [val: string]
}>()

const {
  childrenField = 'children',
  mode = 'vertical',
  data,
  collapsed,
  inverted,
} = defineProps<{
  mode?: 'horizontal' | 'vertical'
  data: MenuRoute[]
  collapsed?: boolean
  inverted?: boolean
  childrenField?: string
}>()

const value = defineModel<string>('active')

const openKeys = ref<string[]>([])
watch(
  value,
  (path) => {
    if (!path || mode === 'horizontal') return
    const ancestors = path.split('/').filter(Boolean).slice(0, -1)
    const paths = ancestors.map((_, index) => '/' + ancestors.slice(0, index + 1).join('/'))
    openKeys.value = [...new Set([...openKeys.value, ...paths])]
  },
  { immediate: true },
)

const menus = computed(() => {
  return generateMenus(data)
})

function renderLabel(route: MenuRoute) {
  if (route.meta?.href) {
    return (
      <a href={route.meta.href} target="_blank">
        {route.meta?.title}
      </a>
    )
  }

  return !route.children ? (
    <RouterLink to={route.path}>{route.meta?.title}</RouterLink>
  ) : (
    <span>{route.meta?.title}</span>
  )
}

function generateMenus(routes: MenuRoute[]): NonNullable<MenuProps['items']> {
  return routes.map((route) => {
    const menuOption: NonNullable<MenuProps['items']>[number] = {
      label: renderLabel(route),
      key: route.path,
      icon: <MenuIcon options={route.meta} />,
    }

    if (childrenField === 'children' && route.children && route.children.length > 0) {
      menuOption.children = generateMenus(route.children)
    }

    return menuOption
  })
}

function handleSelect({ key }: { key: string | number }) {
  value.value = String(key)
  emit('change', String(key))
}
</script>

<style scoped>
.ant-menu-horizontal {
  border-bottom: 0;
}

.ant-menu-horizontal :deep(> .ant-menu-item::after),
.ant-menu-horizontal :deep(> .ant-menu-submenu::after) {
  display: none;
}
</style>
