<script setup lang="ts">
import { useIntersectionObserver, refDebounced, useElementBounding } from '@vueuse/core'
import type { Tx } from '~/utils/types'

const f = useFinance()
const route = useRoute()

const q = ref('')
const qd = refDebounced(q, 200)
const type = ref<'all' | 'exp' | 'inc' | 'int'>('all')
const cat = ref<string | undefined>(undefined)
const acc = ref<'all' | 'Główny' | 'Oszczędnościowy'>('all')
const sort = ref<'new' | 'old' | 'expBig' | 'incBig'>('new')
const allYears = ref(false)
const filtersOpen = ref(false)
const bar = ref<HTMLElement>()
const { height: barH } = useElementBounding(bar)

// filtr kategorii z linku (np. z panelu kategorii)
watch(() => route.query, (qq) => {
  if (typeof qq.cat === 'string') cat.value = qq.cat
  if (qq.all === '1') allYears.value = true
}, { immediate: true })

const typeItems = [
  { label: 'Wszystkie', value: 'all' }, { label: 'Wydatki', value: 'exp' }, { label: 'Wpływy', value: 'inc' }, { label: 'Własne', value: 'int' },
]
const accItems = [{ label: 'Oba', value: 'all' }, { label: 'Główny', value: 'Główny' }, { label: 'Oszczędn.', value: 'Oszczędnościowy' }]
const sortItems = [
  { label: 'Najnowsze', value: 'new' }, { label: 'Najstarsze', value: 'old' }, { label: 'Największe wydatki', value: 'expBig' }, { label: 'Największe wpływy', value: 'incBig' },
]
const catItems = computed(() => [...new Set(f.txs.value.map(t => t.cat))].sort((a, b) => a.localeCompare(b, 'pl')).map(c => ({ label: c, value: c, icon: catIcon(c) })))

const base = computed<Tx[]>(() => allYears.value ? f.txs.value : f.scopeTx.value)
const rows = computed(() => {
  const needle = qd.value.toLowerCase().trim()
  let r = base.value.filter(t =>
    (!needle || `${t.name} ${t.desc} ${t.cat}`.toLowerCase().includes(needle))
    && (!cat.value || t.cat === cat.value)
    && (acc.value === 'all' || t.acc === acc.value)
    && (type.value === 'all'
      || (type.value === 'exp' && t.amount < 0 && t.group !== 'wewnetrzne')
      || (type.value === 'inc' && t.amount > 0 && t.group !== 'wewnetrzne')
      || (type.value === 'int' && t.group === 'wewnetrzne')))
  const s = sort.value
  r = [...r].sort((a, b) =>
    s === 'new' ? b.date.localeCompare(a.date) || b.id - a.id
    : s === 'old' ? a.date.localeCompare(b.date) || a.id - b.id
    : s === 'expBig' ? a.amount - b.amount
    : b.amount - a.amount)
  return r
})
const total = computed(() => rows.value.reduce((s, t) => s + t.amount, 0))

// ---------- doczytywanie ----------
const PAGE = 60
const limit = ref(PAGE)
watch([qd, type, cat, acc, sort, allYears, f.year, f.month], () => { limit.value = PAGE })
const sentinel = ref<HTMLElement>()
useIntersectionObserver(sentinel, ([e]) => { if (e?.isIntersecting && limit.value < rows.value.length) limit.value += PAGE }, { rootMargin: '600px' })

const grouped = computed(() => {
  const vis = rows.value.slice(0, limit.value)
  if (sort.value !== 'new' && sort.value !== 'old') return [{ day: '', sum: 0, items: vis }]
  const out: { day: string, sum: number, items: Tx[] }[] = []
  for (const t of vis) {
    if (out.at(-1)?.day !== t.date) out.push({ day: t.date, sum: 0, items: [] })
    const g = out.at(-1)!
    g.items.push(t)
    if (t.group !== 'wewnetrzne') g.sum += t.amount
  }
  return out
})

const activeCount = computed(() => [type.value !== 'all', !!cat.value, acc.value !== 'all', sort.value !== 'new', allYears.value].filter(Boolean).length)
function reset() { type.value = 'all'; cat.value = undefined; acc.value = 'all'; sort.value = 'new'; allYears.value = false }
const scopeText = computed(() => allYears.value ? 'Wszystkie lata' : f.scopeLabel.value)
</script>

<template>
  <div class="space-y-3">
    <MonthStrip v-if="!allYears" />

    <!-- wyszukiwarka + filtry (przyklejone pod nagłówkiem) -->
    <div ref="bar" class="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 -mx-4 px-4 py-2 lg:mx-0 lg:px-0 bg-default/85 backdrop-blur-xl">
      <div class="flex gap-2">
        <UInput v-model="q" icon="i-lucide-search" placeholder="Szukaj odbiorcy, opisu…" size="lg" class="flex-1" :ui="{ base: 'rounded-xl' }">
          <template v-if="q" #trailing>
            <UButton icon="i-lucide-x" color="neutral" variant="link" size="sm" aria-label="Wyczyść" @click="q = ''" />
          </template>
        </UInput>
        <UChip :show="activeCount > 0" :text="activeCount" size="3xl" inset>
          <UButton icon="i-lucide-sliders-horizontal" size="lg" color="neutral" variant="soft" class="rounded-xl" aria-label="Filtry" @click="filtersOpen = true" />
        </UChip>
      </div>

      <div class="flex gap-2 mt-2 overflow-x-auto no-scrollbar">
        <UBadge v-if="allYears" color="primary" variant="soft" size="lg" class="shrink-0 cursor-pointer" trailing-icon="i-lucide-x" @click="allYears = false">Wszystkie lata</UBadge>
        <UBadge v-if="cat" color="primary" variant="soft" size="lg" class="shrink-0 cursor-pointer" :leading-icon="catIcon(cat)" trailing-icon="i-lucide-x" @click="cat = undefined">{{ cat }}</UBadge>
        <UBadge v-if="type !== 'all'" color="primary" variant="soft" size="lg" class="shrink-0 cursor-pointer" trailing-icon="i-lucide-x" @click="type = 'all'">{{ typeItems.find(i => i.value === type)!.label }}</UBadge>
        <UBadge v-if="acc !== 'all'" color="primary" variant="soft" size="lg" class="shrink-0 cursor-pointer" trailing-icon="i-lucide-x" @click="acc = 'all'">{{ acc }}</UBadge>
        <UBadge v-if="sort !== 'new'" color="neutral" variant="soft" size="lg" class="shrink-0 cursor-pointer" trailing-icon="i-lucide-x" @click="sort = 'new'">{{ sortItems.find(i => i.value === sort)!.label }}</UBadge>
      </div>

      <div class="flex justify-between text-xs text-muted mt-1.5">
        <span>{{ scopeText }} · {{ fmt(rows.length) }} pozycji</span>
        <span>suma <b :class="total >= 0 ? 'text-success' : 'text-error'">{{ zl(total, 2) }}</b></span>
      </div>
    </div>

    <!-- bez overflow-hidden, żeby nagłówki dni mogły się przyklejać -->
    <div class="rounded-2xl border border-default bg-muted/70 dark:bg-elevated/40">
      <div v-if="!rows.length" class="py-16 text-center text-muted text-sm">
        <UIcon name="i-lucide-search" class="size-8 mb-2 opacity-50" />
        <div>Brak transakcji dla tych filtrów</div>
        <UButton v-if="activeCount || q" class="mt-3" color="neutral" variant="soft" size="sm" @click="reset(); q = ''">Wyczyść filtry</UButton>
      </div>
      <div v-for="g in grouped" :key="g.day || 'flat'">
        <div v-if="g.day" :style="{ top: `calc(3.5rem + env(safe-area-inset-top) + ${barH}px)` }" class="sticky z-10 flex justify-between px-4 py-1.5 text-xs font-medium bg-elevated/95 backdrop-blur border-y border-default">
          <span class="first-letter:uppercase">{{ dateLong(g.day) }} {{ allYears || g.day.slice(0, 4) !== f.year.value ? g.day.slice(0, 4) : '' }}</span>
          <span class="tabular-nums" :class="g.sum >= 0 ? 'text-success' : 'text-muted'">{{ g.sum ? zlSigned(g.sum, 2) : '' }}</span>
        </div>
        <div class="px-4 py-1">
          <TxRow v-for="t in g.items" :key="t.id" :tx="t" :show-date="!g.day" />
        </div>
      </div>
      <div ref="sentinel" class="h-4" />
      <div v-if="limit < rows.length" class="pb-4 text-center">
        <UButton color="neutral" variant="ghost" size="sm" @click="limit += PAGE">Pokaż więcej ({{ rows.length - limit }})</UButton>
      </div>
    </div>

    <Sheet v-model:open="filtersOpen" title="Filtry">
      <div class="space-y-5">
        <div class="space-y-2">
          <div class="text-sm font-medium">Rodzaj</div>
          <UTabs v-model="type" :items="typeItems" :content="false" size="sm" class="w-full" />
        </div>
        <div class="space-y-2">
          <div class="text-sm font-medium">Kategoria</div>
          <USelectMenu
            v-model="cat" :items="catItems" value-key="value" placeholder="Wszystkie kategorie" size="lg" class="w-full"
            :search-input="{ placeholder: 'Szukaj kategorii…' }" clear
          />
        </div>
        <div class="space-y-2">
          <div class="text-sm font-medium">Rachunek</div>
          <UTabs v-model="acc" :items="accItems" :content="false" size="sm" class="w-full" />
        </div>
        <div class="space-y-2">
          <div class="text-sm font-medium">Sortowanie</div>
          <div class="grid grid-cols-2 gap-2">
            <UButton
              v-for="s in sortItems" :key="s.value" :color="sort === s.value ? 'primary' : 'neutral'" :variant="sort === s.value ? 'solid' : 'soft'"
              block @click="sort = s.value as any"
            >
              {{ s.label }}
            </UButton>
          </div>
        </div>
        <USwitch v-model="allYears" label="Szukaj we wszystkich latach" />
        <div class="grid grid-cols-2 gap-2 pt-2">
          <UButton color="neutral" variant="soft" block @click="reset">Wyczyść</UButton>
          <UButton block @click="filtersOpen = false">Pokaż {{ fmt(rows.length) }}</UButton>
        </div>
      </div>
    </Sheet>
  </div>
</template>
