<script setup lang="ts">
const props = defineProps<{ cur: number, prev?: number | null, goodWhenUp?: boolean }>()
const c = computed(() => change(props.cur, props.prev, !!props.goodWhenUp))
</script>

<template>
  <UBadge v-if="c" :color="c.color" variant="soft" size="sm" class="tabular-nums font-semibold">{{ c.label }}</UBadge>
</template>
