<script setup lang="ts">
const route = useRoute()
const { year, years, setYear, isPartialYear } = useFinance()
const { settings, tx, cat } = useDetails()

const NAV = [
  { to: '/', label: 'Przegląd', icon: 'i-lucide-layout-dashboard' },
  { to: '/kategorie', label: 'Kategorie', icon: 'i-lucide-chart-pie' },
  { to: '/miesiace', label: 'Miesiące', icon: 'i-lucide-calendar-days' },
  { to: '/transakcje', label: 'Transakcje', icon: 'i-lucide-list' },
  { to: '/porownanie', label: 'Lata', icon: 'i-lucide-chart-column' },
]
const isCompare = computed(() => route.path === '/porownanie')
const yearItems = computed(() => years.value.map(y => ({ label: isPartialYear(y) ? `${y}*` : y, value: y })))
const yearModel = computed({ get: () => year.value, set: (v: string) => setYear(v) })

// przewiń na górę przy zmianie zakładki
watch(() => route.path, () => {
  window.scrollTo({ top: 0 })
  tx.value = null
  cat.value = null
  settings.value = false
})
</script>

<template>
  <div class="min-h-dvh flex flex-col">
    <!-- Nagłówek -->
    <header class="sticky top-0 z-30 pt-safe bg-default/80 backdrop-blur-xl border-b border-default">
      <div class="max-w-7xl mx-auto px-4 lg:px-6 h-14 flex items-center gap-3">
        <NuxtLink to="/" class="flex items-center gap-2 shrink-0">
          <span class="size-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
            <UIcon name="i-lucide-wallet" class="size-4.5 text-white" />
          </span>
          <span class="font-bold text-lg hidden sm:block">Finanse</span>
        </NuxtLink>

        <!-- nawigacja desktop -->
        <nav class="hidden lg:flex items-center gap-1 ms-4">
          <NuxtLink
            v-for="n in NAV" :key="n.to" :to="n.to"
            class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
            :class="route.path === n.to ? 'bg-elevated text-highlighted' : 'text-muted hover:text-highlighted hover:bg-elevated/50'"
          >
            <UIcon :name="n.icon" class="size-4" />{{ n.to === '/porownanie' ? 'Porównanie lat' : n.label }}
          </NuxtLink>
        </nav>

        <div class="flex-1" />

        <UTabs
          v-if="!isCompare"
          v-model="yearModel" :items="yearItems" :content="false" size="sm" color="primary"
          :ui="{ list: 'p-0.5', trigger: 'px-2.5 sm:px-3 font-semibold' }"
        />
        <span v-else class="text-sm font-semibold text-muted">{{ years[0] }}–{{ years.at(-1) }}</span>

        <UButton icon="i-lucide-settings-2" color="neutral" variant="ghost" aria-label="Ustawienia" @click="settings = true" />
      </div>
    </header>

    <main class="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-6 pt-4 pb-28 lg:pb-12">
      <slot />
    </main>

    <!-- Dolna nawigacja (telefon) -->
    <nav class="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-default/85 backdrop-blur-xl border-t border-default pb-safe">
      <div class="grid grid-cols-5">
        <NuxtLink
          v-for="n in NAV" :key="n.to" :to="n.to"
          class="flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-medium transition-colors active:scale-95"
          :class="route.path === n.to ? 'text-primary' : 'text-muted'"
        >
          <span class="px-4 py-1 rounded-full transition-colors" :class="route.path === n.to ? 'bg-primary/15' : ''">
            <UIcon :name="n.icon" class="size-5 block" />
          </span>
          {{ n.label }}
        </NuxtLink>
      </div>
    </nav>

    <TxSheet />
    <CategorySheet />
    <SettingsSheet />
  </div>
</template>
