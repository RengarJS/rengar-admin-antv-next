<template>
  <ACard class="h-full">
    <ASpace align="center">
      <span class="text-primary">当前计数：{{ count }}</span>
      <AButton type="primary" @click="count++">增加</AButton>
    </ASpace>
  </ACard>
</template>

<script setup lang="ts">
definePage({
  meta: {
    title: 'keep-alive',
    keepAlive: true,
    order: 1,
  },
})

const count = ref(0)
</script>

<style scoped></style>
