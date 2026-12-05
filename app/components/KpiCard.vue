<script setup lang="ts">
defineProps<{
  label: string
  value: string
  hint?: string
  tone?: 'pos' | 'neg' | 'default'
  icon?: string
  cur?: number
  prev?: number | null
  prevLabel?: string
  goodWhenUp?: boolean
}>()
</script>

<template>
  <div class="rounded-2xl border border-default bg-muted/70 dark:bg-gradient-to-b dark:from-elevated/60 dark:to-muted/60 p-3.5 sm:p-4 min-w-0">
    <div class="flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-wider text-muted font-medium">
      <UIcon v-if="icon" :name="icon" class="size-3.5" />{{ label }}
    </div>
    <div
      class="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight truncate"
      :class="tone === 'pos' ? 'text-success' : tone === 'neg' ? 'text-error' : 'text-highlighted'"
    >
      {{ value }}
    </div>
    <div v-if="hint" class="text-xs text-muted mt-0.5 truncate">{{ hint }}</div>
    <div v-if="prev" class="mt-1.5 flex items-center gap-1.5 flex-wrap">
      <ChangeBadge :cur="cur!" :prev="prev" :good-when-up="goodWhenUp" />
      <span class="text-[11px] text-dimmed">{{ prevLabel }}</span>
    </div>
  </div>
</template>
