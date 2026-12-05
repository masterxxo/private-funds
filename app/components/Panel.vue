<script setup lang="ts">
defineProps<{ title?: string, subtitle?: string, icon?: string, flush?: boolean }>()
</script>

<template>
  <section class="rounded-2xl border border-default bg-muted/70 dark:bg-gradient-to-b dark:from-elevated/60 dark:to-muted/60 overflow-hidden">
    <header v-if="title || $slots.actions" class="flex items-center justify-between gap-3 px-4 pt-4 pb-2">
      <div class="min-w-0">
        <h2 class="font-semibold text-highlighted flex items-center gap-2 text-[15px]">
          <UIcon v-if="icon" :name="icon" class="size-4 text-muted" />{{ title }}
        </h2>
        <p v-if="subtitle" class="text-xs text-muted mt-0.5">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </header>
    <div :class="flush ? '' : 'px-4 pb-4'">
      <slot />
    </div>
  </section>
</template>
