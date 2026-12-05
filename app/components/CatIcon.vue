<script setup lang="ts">
const props = withDefaults(defineProps<{ cat: string, size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })
const { catColor } = useFinance()
const color = computed(() => catColor(props.cat))
const box = { sm: 'size-7 rounded-lg', md: 'size-9 rounded-xl', lg: 'size-12 rounded-2xl' }
const ico = { sm: 'size-3.5', md: 'size-4.5', lg: 'size-6' }
</script>

<template>
  <span :class="['shrink-0 flex items-center justify-center', box[size]]" :style="{ background: `${color}22`, color }">
    <UIcon :name="catIcon(cat)" :class="ico[size]" />
  </span>
</template>
