<script setup lang="ts">
// Poziomy pasek miesięcy – przewijany palcem, zaznaczony miesiąc zawsze widoczny.
const { year, month, monthsOfYear, isPartialMonth } = useFinance()
const strip = ref<HTMLElement>()

const items = computed(() => {
  const avail = new Set(monthsOfYear(year.value))
  return MONTHS.map((n, i) => {
    const k = `${year.value}-${String(i + 1).padStart(2, '0')}`
    return { k, label: n, short: MS[i]!, on: avail.has(k), partial: avail.has(k) && isPartialMonth(k) }
  })
})

function scrollToActive() {
  nextTick(() => strip.value?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }))
}
watch([month, year], scrollToActive)
onMounted(scrollToActive)

const btn = 'shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all active:scale-95 snap-start'
</script>

<template>
  <div ref="strip" class="-mx-4 px-4 lg:mx-0 lg:px-0 flex gap-2 overflow-x-auto no-scrollbar snap-x scroll-px-4 pb-1">
    <button
      :data-active="!month" :class="[btn, !month ? 'bg-primary text-inverted border-primary' : 'border-default bg-elevated/50 text-default']"
      @click="month = ''"
    >
      Cały rok
    </button>
    <button
      v-for="m in items" :key="m.k" :data-active="month === m.k" :disabled="!m.on"
      :class="[btn, month === m.k ? 'bg-primary text-inverted border-primary' : 'border-default bg-elevated/50 text-default', !m.on && 'opacity-30']"
      @click="month = month === m.k ? '' : m.k"
    >
      <span class="sm:hidden">{{ m.short }}</span><span class="hidden sm:inline">{{ m.label }}</span><span v-if="m.partial" class="opacity-60">*</span>
    </button>
  </div>
</template>
