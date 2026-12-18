<template>
  <ALayout has-sider class="app-layout relative h-screen">
    <ALayoutSider
      :trigger="null"
      v-if="isPc"
      :class="{ 'layout-inverted': userConfig.invertedAside }"
      :width="userConfig.asideWidth"
      :collapsed="systemConfig.asideCollapse"
      :collapsed-width="systemConfig.asideCollapseWidth"
    >
      <div class="h-full w-full flex flex-col">
        <div
          :style="{
            height: numberToPx(userConfig.headerHeight),
          }"
        >
          <SysLogo :show-title="!systemConfig.asideCollapse" />
        </div>

        <div class="hidden-scrollbar min-h-0 flex-1 overflow-y-auto">
          <SysMenu
            :inverted="userConfig.invertedAside"
            v-model:active="menuStore.activeMenu"
            :data="menuStore.menuRoutes"
            :collapsed="systemConfig.asideCollapse"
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
import SysMenu from '@/layouts/components/common/SysMenu.vue'
import AppSearchModal from '@/layouts/components/AppSearchModal.vue'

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
</script>

<style scoped></style>
