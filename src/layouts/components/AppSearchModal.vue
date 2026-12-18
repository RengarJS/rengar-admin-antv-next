<template>
  <AModal v-model:open="show" title="搜索" :width="600" :style="{ top: '20px' }">
    <div ref="modalRef">
      <AInput
        allow-clear
        size="large"
        v-model:value="searchContent"
        placeholder="搜索菜单页面"
        @keypress.enter="handleEnter"
        @keydown="handleKeyDown"
        @blur="isComposing = false"
      ></AInput>

      <div v-if="!searchContent && searchHistoryMenus.length" class="mt-6">
        <div class="flex items-center justify-between">
          <div>历史记录</div>
          <div class="text-gray-400">
            <AButton size="small" type="link" @click="menuStore.clearSearchHistoryMenus"> 清空 </AButton>
          </div>
        </div>
        <ACard
          v-for="(route, index) in searchHistoryMenus"
          size="small"
          hoverable
          :key="route.path"
          class="mt-3 cursor-pointer"
          :class="{ 'search-active': activeIndex === index }"
          @click="handleClick(route)"
        >
          <div class="flex items-center gap-3 text-base">
            <MenuIcon :options="route.meta"></MenuIcon>

            <div>{{ route.meta?.title }}</div>
          </div>

          <div @click.stop="menuStore.removeSearchHistoryMenu(route)" class="i-ant-design:close-outlined"></div>
        </ACard>
      </div>
      <AEmpty v-if="!searchHistoryMenus.length && !searchRoutes.length" description="暂无数据" class="mt-6"></AEmpty>
      <div v-if="searchRoutes.length" class="mt-6">
        <ACard
          v-for="(route, index) in searchRoutes"
          size="small"
          hoverable
          :key="route.path"
          class="cursor-pointer"
          :class="{ 'mt-3': index > 0, 'search-active': activeIndex === index }"
          @click="handleClick(route)"
        >
          <div class="flex items-center gap-3 text-base">
            <MenuIcon :options="route.meta"></MenuIcon>

            <div>{{ route.meta?.title }}</div>
          </div>

          <div class="i-ant-design:enter-outlined"></div>
        </ACard>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center gap-2 text-gray">
        <div class="border-gary border rounded p-1">
          <div class="i-ant-design:enter-outlined"></div>
        </div>
        <div class="mr-4">选择</div>
        <div class="border-gary border rounded p-1">
          <div class="i-ant-design:arrow-up-outlined"></div>
        </div>

        <div class="border-gary border rounded p-1">
          <div class="i-ant-design:arrow-down-outlined"></div>
        </div>

        <div class="mr-4">切换</div>

        <div class="border-gary border rounded p-1">Del</div>
        <div>删除</div>
        <div class="border-gary ml-4 border rounded p-1">Esc</div>
        <div>关闭</div>
      </div>
    </template>
  </AModal>
</template>

<script setup lang="ts">
import { useMenuStore } from '@/stores'
import { getMenuLeaves } from '@/stores/modules/menu'
import type { MenuRoute } from '@/router/utils'
import { useMagicKeys, whenever } from '@vueuse/core'

const show = defineModel<boolean>('show', {
  required: true,
})

const menuStore = useMenuStore()

const { menuRoutes, searchHistoryMenus } = storeToRefs(menuStore)

const searchContent = ref('')
const activeIndex = ref(-1) // 修改默认值为-1，表示无选中项

let isComposing = false
function handleKeyDown(e: KeyboardEvent) {
  isComposing = e.isComposing
}

const {
  ArrowUp,
  ArrowDown,
  Enter,
  Delete: DeleteKey,
} = useMagicKeys({
  passive: false,
  onEventFired(e) {
    if (show.value && ['ArrowUp', 'ArrowDown', 'Enter', 'Delete'].includes(e.key) && e.type === 'keydown') {
      e.preventDefault()
    }
  },
})

// 监听上下箭头键
whenever(ArrowUp!, () => {
  if (!show.value || isComposing) {
    return
  }
  if (searchContent.value && searchRoutes.value.length > 0) {
    // 搜索模式
    activeIndex.value = (activeIndex.value - 1 + searchRoutes.value.length) % searchRoutes.value.length
  } else if (!searchContent.value && searchHistoryMenus.value.length > 0) {
    // 历史记录模式
    activeIndex.value = (activeIndex.value - 1 + searchHistoryMenus.value.length) % searchHistoryMenus.value.length
  }
})

whenever(ArrowDown!, () => {
  if (!show.value || isComposing) {
    return
  }
  if (searchContent.value && searchRoutes.value.length > 0) {
    // 搜索模式
    activeIndex.value = (activeIndex.value + 1) % searchRoutes.value.length
  } else if (!searchContent.value && searchHistoryMenus.value.length > 0) {
    // 历史记录模式
    activeIndex.value = (activeIndex.value + 1) % searchHistoryMenus.value.length
  }
})

// 监听 Enter 键
whenever(Enter!, () => {
  if (!show.value || isComposing) {
    return
  }
  if (searchContent.value && searchRoutes.value.length > 0) {
    // 搜索模式
    if (activeIndex.value >= 0 && searchRoutes.value[activeIndex.value]) {
      handleClick(searchRoutes.value[activeIndex.value]!)
    } else if (searchRoutes.value.length > 0) {
      // 如果没有选择任何项，选择第一项
      handleClick(searchRoutes.value[0]!)
    }
  } else if (!searchContent.value && searchHistoryMenus.value.length > 0) {
    // 历史记录模式
    if (activeIndex.value >= 0 && searchHistoryMenus.value[activeIndex.value]) {
      handleClick(searchHistoryMenus.value[activeIndex.value]!)
    } else if (searchHistoryMenus.value.length > 0) {
      // 如果没有选择任何项，选择第一项
      handleClick(searchHistoryMenus.value[0]!)
    }
  }
})

// 监听 Delete 键，只在历史记录模式下有效
whenever(DeleteKey!, () => {
  if (!show.value || isComposing) {
    return
  }
  if (!searchContent.value && searchHistoryMenus.value.length > 0 && activeIndex.value >= 0) {
    // 删除当前选中的历史记录项
    const currentRoute = searchHistoryMenus.value[activeIndex.value]
    handleRemove(currentRoute!)
  }
})

function handleRemove(route: MenuRoute) {
  // 记录当前选中项的索引
  const currentIndex = activeIndex.value
  menuStore.removeSearchHistoryMenu(route)

  // 如果删除的是当前选中的项，需要重新设置选中状态
  nextTick(() => {
    if (searchHistoryMenus.value.length === 0) {
      // 如果历史记录为空，将选中索引设为-1
      activeIndex.value = -1
    } else if (currentIndex < searchHistoryMenus.value.length) {
      // 如果删除后还有历史记录且当前索引仍在范围内，保持当前索引
      activeIndex.value = currentIndex
    } else {
      // 如果当前索引超出范围，则选中最后一项
      activeIndex.value = Math.max(0, searchHistoryMenus.value.length - 1)
    }
  })
}

const router = useRouter()

function handleEnter() {
  if (searchContent.value && searchRoutes.value.length > 0) {
    // 搜索模式
    if (activeIndex.value >= 0 && searchRoutes.value[activeIndex.value]) {
      handleClick(searchRoutes.value[activeIndex.value]!)
    } else if (searchRoutes.value.length > 0) {
      // 如果没有选择任何项，选择第一项
      handleClick(searchRoutes.value[0]!)
    }
  } else if (!searchContent.value && searchHistoryMenus.value.length > 0) {
    // 历史记录模式
    if (activeIndex.value >= 0 && searchHistoryMenus.value[activeIndex.value]) {
      handleClick(searchHistoryMenus.value[activeIndex.value]!)
    } else if (searchHistoryMenus.value.length > 0) {
      // 如果没有选择任何项，选择第一项
      handleClick(searchHistoryMenus.value[0]!)
    }
  }
}

function handleClick(route: MenuRoute) {
  if (route.meta.href) window.open(route.meta.href, '_blank', 'noopener,noreferrer')
  else router.push(route.path)
  show.value = false
  menuStore.addSearchHistoryMenu(route)
}

function flattenAndSearchRoutes(routes: MenuRoute[], keyword: string) {
  const lowerKeyword = keyword.trim().toLowerCase()
  if (!lowerKeyword) return []
  return getMenuLeaves(routes).filter((item) => item.meta.title.toLowerCase().includes(lowerKeyword))
}

const searchRoutes = computed(() => {
  const result = flattenAndSearchRoutes(menuRoutes.value, searchContent.value)
  if (result.length > 0) {
    activeIndex.value = 0
  } else {
    activeIndex.value = -1
  }
  return result
})

watch(show, (value) => {
  if (!value) {
    nextTick(() => {
      // 关闭弹框时重置所有状态
      activeIndex.value = -1
      searchContent.value = ''
    })
  } else {
    nextTick(() => {
      // 打开弹框时，根据是否有搜索内容设置高亮项
      if (searchContent.value && searchRoutes.value.length > 0) {
        activeIndex.value = 0
      } else if (!searchContent.value && searchHistoryMenus.value.length > 0) {
        activeIndex.value = 0 // 默认高亮历史记录的第一项
      } else {
        activeIndex.value = -1
      }
    })
  }
})

// 监听searchContent变化，当清空搜索内容时，自动高亮历史记录第一项
watch(
  searchContent,
  (newVal) => {
    if (!newVal && searchHistoryMenus.value.length > 0) {
      activeIndex.value = 0
    } else if (newVal && searchRoutes.value.length > 0) {
      activeIndex.value = 0
    }
  },
  { immediate: true },
)
</script>

<style scoped>
:deep(.ant-card-body) {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.search-active {
  background: var(--ant-color-primary-bg);
}
</style>
