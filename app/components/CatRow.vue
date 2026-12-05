<script setup lang="ts">
defineProps<{ cat: string, total: number, share: number, max: number, sub?: string }>()
defineEmits<{ select: [] }>()
const { catColor } = useFinance()
</script>

<template>
  <button class="w-full flex items-center gap-3 py-2 px-2 -mx-2 rounded-xl text-left hover:bg-elevated/60 active:bg-elevated transition-colors" @click="$emit('select')">
    <CatIcon :cat="cat" />
    <div class="flex-1 min-w-0">
      <div class="flex items-baseline justify-between gap-2">
        <span class="text-sm font-medium truncate">{{ cat }}</span>
        <span class="text-sm font-semibold tabular-nums shrink-0">{{ zl(total) }}</span>
      </div>
      <div class="mt-1.5 h-1.5 rounded-full bg-accented/60 overflow-hidden">
        <div class="h-full rounded-full" :style="{ width: `${(total / max) * 100}%`, background: catColor(cat) }" />
      </div>
      <div class="mt-1 flex justify-between text-[11px] text-muted">
        <span>{{ fmt(share * 100, 1) }}%</span><span v-if="sub">{{ sub }}</span>
      </div>
    </div>
  </button>
</template>
