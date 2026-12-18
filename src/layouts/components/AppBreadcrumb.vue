<template>
  <ABreadcrumb>
    <ABreadcrumbItem v-for="item in breadcrumb" :key="item.name ?? item.path">
      <div class="flex items-center gap-1">
        <span class="inline-flex">
          <MenuIcon :options="item.meta"></MenuIcon>
        </span>
        <span> {{ item.meta.title }}</span>
      </div>
    </ABreadcrumbItem>
  </ABreadcrumb>
</template>

<script setup lang="ts">
const route = useRoute()
const breadcrumb = computed(() => {
  return route.matched.filter((record) => !record.meta.isLayout && record.meta.title)
})
</script>

<style scoped></style>
