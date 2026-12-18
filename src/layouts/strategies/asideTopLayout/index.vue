<template>
  <ALayout class="app-layout relative h-screen">
    <ALayoutHeader
      :class="{ 'layout-inverted': userConfig.invertedHeader }"
      :style="{
        height: numberToPx(userConfig.headerHeight),
      }"
    >
      <AppHeader :show-logo="true" :show-aside-control="showAsideControl">
        <SysMenu
          v-if="isPc"
          :inverted="userConfig.invertedHeader"
          mode="horizontal"
          :data="menuStore.menuRoutes"
          children-field="list"
          v-model:active="menuStore.topActiveName"
        />
      </AppHeader>
    </ALayoutHeader>

    <ALayout
      has-sider
      class="absolute inset-x-0"
      :style="{
        top: numberToPx(userConfig.headerHeight),
        bottom: 0,
      }"
    >
      <ALayoutSider
        :trigger="null"
        v-if="showAppAside"
        :class="{ 'layout-inverted': userConfig.invertedAside }"
        :width="userConfig.asideWidth"
        :collapsed="systemConfig.asideCollapse"
        :collapsed-width="systemConfig.asideCollapseWidth"
      >
        <SysMenu
          :inverted="userConfig.invertedAside"
          v-model:active="menuStore.activeMenu"
          :data="menuStore.subMenuRoutes"
          :collapsed="systemConfig.asideCollapse"
        />
      </ALayoutSider>

      <ALayout class="relative min-w-0">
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
import SysMenu from '@/layouts/components/common/SysMenu.vue'
import AppSearchModal from '@/layouts/components/AppSearchModal.vue'

const appStore = useAppStore()
const { userConfig, systemConfig, showConfigDrawer, showMenuDrawer, showRouterView, isPc, showSearchModal } =
  storeToRefs(appStore)

const layoutContentStyle = computed(() => {
  const style = {
    top: userConfig.value.showTabs ? numberToPx(userConfig.value.tabHeight) : '0px',
    bottom: userConfig.value.showFooter ? numberToPx(userConfig.value.footerHeight) : '0px',
    padding: numberToPx(userConfig.value.gap),
  }
  return style
})

const menuStore = useMenuStore()

const showAppAside = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length > 0) return true
  return false
})

const showAsideControl = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length === 0) return false
  return true
})
</script>

<style scoped></style>
