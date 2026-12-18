<template>
  <ALayout has-sider class="app-layout relative h-screen">
    <ALayoutSider
      :trigger="null"
      v-if="isPc"
      :class="{ 'layout-inverted': userConfig.invertedAside }"
      :width="systemConfig.doubleFirstAideWidth"
      :style="{
        zIndex: 2,
      }"
      :collapsed="systemConfig.asideCollapse"
      :collapsed-width="systemConfig.asideCollapseWidth"
    >
      <div class="h-full w-full flex flex-col">
        <div
          :style="{
            height: numberToPx(userConfig.headerHeight),
          }"
        >
          <SysLogo :show-title="false" />
        </div>

        <div class="hidden-scrollbar min-h-0 flex-1 overflow-y-auto">
          <SysMenu
            :inverted="userConfig.invertedAside"
            v-model:active="menuStore.topActiveName"
            :data="menuStore.menuRoutes"
            @change="handleFirstLevenChange"
          />
        </div>
      </div>
    </ALayoutSider>

    <ALayoutSider
      :trigger="null"
      v-if="isPc && showSecondAside"
      :class="{ 'layout-inverted': userConfig.invertedAside }"
      :width="userConfig.asideWidth"
      :style="{
        zIndex: 2,
        border: userConfig.fixedSubMenu ? undefined : 0,
      }"
      :collapsed="!userConfig.fixedSubMenu || systemConfig.asideCollapse"
      :collapsed-width="userConfig.fixedSubMenu ? systemConfig.asideCollapseWidth : 0"
    >
      <div v-if="userConfig.fixedSubMenu" class="h-full w-full flex flex-col">
        <div
          :style="{
            height: numberToPx(userConfig.headerHeight),
          }"
        >
          <div class="h-full flex items-center justify-between px-4">
            <SysLogo v-if="!systemConfig.asideCollapse" :show-logo="false" />
            <div class="px-2">
              <ATooltip placement="bottom">
                <template #title><span>取消固定</span></template>
                <div class="flex-center p-1">
                  <i
                    class="i-pixel:thumbtack-solid cursor-pointer text-xl text-primary"
                    @click="toggleFixedSubMenu(false)"
                  ></i>
                </div>
              </ATooltip>
            </div>
          </div>
        </div>

        <div class="hidden-scrollbar min-h-0 flex-1 overflow-y-auto">
          <SysSubMenu
            :data="menuStore.subMenuRoutes"
            v-model:active="menuStore.activeMenu"
            :collapsed="appStore.systemConfig.asideCollapse"
          />
        </div>
      </div>
    </ALayoutSider>
    <ALayout class="relative min-w-0">
      <ALayoutHeader
        :class="{ 'layout-inverted': userConfig.invertedHeader }"
        :style="{
          height: numberToPx(userConfig.headerHeight),
        }"
      >
        <AppHeader :show-logo="!isPc" :show-aside-control="showAsideControl">
          <AppBreadcrumb v-if="showAppBreadcrumb" />
        </AppHeader>
      </ALayoutHeader>
      <ALayoutHeader
        v-if="userConfig.showTabs"
        :style="{
          height: numberToPx(userConfig.tabHeight),
        }"
      >
        <AppTabs />
      </ALayoutHeader>
      <ALayoutContent
        class="absolute inset-x-0 overflow-auto"
        :style="layoutContentStyle"
        :ref="(el) => el && appStore.setLayoutContentRef((el as ComponentPublicInstance).$el)"
      >
        <AppRouterView v-if="showRouterView" />
      </ALayoutContent>
      <ALayoutFooter
        v-if="userConfig.showFooter"
        class="absolute inset-x-0 bottom-0"
        :style="{
          height: numberToPx(userConfig.footerHeight),
        }"
      >
        <AppFooter />
      </ALayoutFooter>

      <ALayout
        v-if="isPc && showSubMenu && !userConfig.fixedSubMenu && showSecondAside"
        ref="target"
        :has-sider="false"
        class="absolute shadow-lg"
        :style="{
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 3,
          width: numberToPx(userConfig.asideWidth),
        }"
      >
        <ALayoutHeader
          :class="{ 'layout-inverted': userConfig.invertedAside }"
          :style="{
            height: numberToPx(userConfig.headerHeight),
          }"
        >
          <div class="h-full flex items-center justify-between px-4">
            <SysLogo :show-logo="false" />
            <div class="px-2">
              <ATooltip placement="bottom">
                <template #title><span>固定</span></template>
                <div class="flex-center p-1">
                  <i
                    class="i-pixel:thumbtack cursor-pointer text-xl text-primary"
                    @click="toggleFixedSubMenu(true)"
                  ></i>
                </div>
              </ATooltip>
            </div>
          </div>
        </ALayoutHeader>
        <ALayoutSider
          :trigger="null"
          class="absolute inset-x-0 overflow-y-auto"
          :style="{
            top: numberToPx(userConfig.headerHeight),
            bottom: 0,
          }"
          :class="{ 'layout-inverted': userConfig.invertedAside }"
          width="100%"
        >
          <SysSubMenu
            :data="menuStore.subMenuRoutes"
            v-model:active="menuStore.activeMenu"
            @change="handleSubmenuChange"
          />
        </ALayoutSider>
      </ALayout>
    </ALayout>

    <AppConfigDrawer v-model:show="showConfigDrawer" />
    <AppMobieDrawer v-model:show="showMenuDrawer" />
    <AppSearchModal v-model:show="showSearchModal" />
  </ALayout>
</template>

<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { useAppStore, useMenuStore } from '@/stores'
import { numberToPx } from '@/utils/tools'
import AppFooter from '@/layouts/components/AppFooter.vue'
import AppTabs from '@/layouts/components/AppTabs.vue'
import AppHeader from '@/layouts/components/AppHeader.vue'
import AppRouterView from '@/layouts/components/AppRouterView.vue'
import AppConfigDrawer from '@/layouts/components/AppConfigDrawer.vue'
import AppMobieDrawer from '@/layouts/components/AppMobieDrawer.vue'
import AppBreadcrumb from '@/layouts/components/AppBreadcrumb.vue'
import SysLogo from '@/layouts/components/common/SysLogo.vue'
import SysMenu from './components/SysMenu.vue'
import AppSearchModal from '@/layouts/components/AppSearchModal.vue'
import SysSubMenu from './components/SysSubMenu.vue'

import { onClickOutside } from '@vueuse/core'

const menuStore = useMenuStore()

const appStore = useAppStore()
const { userConfig, systemConfig, showConfigDrawer, isMobile, showMenuDrawer, showRouterView, isPc, showSearchModal } =
  storeToRefs(appStore)

const layoutContentStyle = computed(() => {
  const style = {
    top: `calc(${numberToPx(userConfig.value.headerHeight)} + ${userConfig.value.showTabs ? numberToPx(userConfig.value.tabHeight) : '0px'})`,
    bottom: userConfig.value.showFooter ? numberToPx(userConfig.value.footerHeight) : '0px',
    padding: numberToPx(userConfig.value.gap),
  }
  return style
})

const showAppBreadcrumb = computed(() => {
  if (!userConfig.value.showBreadcrumb) return false
  if (isMobile.value) return false
  return true
})

const showAsideControl = computed(() => {
  if (!isPc.value) return false
  return true
})

const showSubMenu = ref(false)
const target = useTemplateRef<ComponentPublicInstance>('target')

onClickOutside(target, () => {
  showSubMenu.value = false
})

const showSecondAside = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length > 0) return true
  return false
})

function handleSubmenuChange() {
  showSubMenu.value = false
}

function toggleFixedSubMenu(fixed: boolean) {
  appStore.userConfig.fixedSubMenu = fixed
}

function handleFirstLevenChange(show: boolean) {
  showSubMenu.value = show
}
</script>

<style scoped></style>
