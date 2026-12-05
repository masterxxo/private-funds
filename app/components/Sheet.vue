<script setup lang="ts">
// Wspólny panel: bottom sheet na telefonie (z uchwytem do zsuwania), panel boczny na desktopie.
defineProps<{ title?: string, description?: string }>()
const open = defineModel<boolean>('open', { default: false })
const direction = useSheetDirection()
</script>

<template>
  <UDrawer
    v-model:open="open"
    :direction="direction"
    :handle="direction === 'bottom'"
    :title="title"
    :description="description"
    :ui="{
      content: direction === 'right' ? 'w-full max-w-md' : 'max-h-[92dvh]',
      header: 'px-4 sm:px-5',
      body: 'px-4 sm:px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] overflow-y-auto',
      title: 'text-lg font-semibold',
    }"
  >
    <template #body>
      <slot />
    </template>
  </UDrawer>
</template>
