<script setup lang="ts">
import type { Tx } from '~/utils/types'

const { cat } = useDetails()
const f = useFinance()
const open = computed({ get: () => !!cat.value, set: (v) => { if (!v) cat.value = null } })
const shown = ref(cat.value)
watch(cat, (c) => { if (c) shown.value = c })

const all = computed<Tx[]>(() => shown.value ? f.txs.value.filter(t => t.cat === shown.value!.name && t.group !== 'wewnetrzne') : [])
const isIncome = computed(() => f.sum(all.value) > 0)
const yearMode = computed(() => shown.value?.mode === 'year')
const scoped = computed(() => yearMode.value ? all.value.filter(t => yKey(t.date) === f.year.value) : all.value)
const total = computed(() => Math.abs(f.sum(scoped.value)))
const months = computed(() => yearMode.value ? f.yearMonths(f.year.value) : f.years.value.reduce((s, y) => s + f.yearMonths(y), 0))
const prevAvg = computed(() => {
  if (!yearMode.value) return null
  const py = String(+f.year.value - 1)
  if (!f.data.value?.meta.years[py]) return null
  return Math.abs(f.sum(all.value.filter(t => yKey(t.date) === py))) / f.yearMonths(py)
})
const share = computed(() => {
  const base = yearMode.value ? f.txOfYear(f.year.value) : f.txs.value
  const denom = isIncome.value ? f.incOf(base) : -f.sum(base.filter(t => t.amount < 0 && t.group !== 'wewnetrzne'))
  return denom ? total.value / denom : 0
})

const chart = computed(() => {
  const keys = yearMode.value
    ? f.monthsOfYear(f.year.value)
    : [...new Set(f.txs.value.map(t => mKey(t.date)))].sort()
  const vals = keys.map(k => Math.abs(f.sum(all.value.filter(t => mKey(t.date) === k))))
  return {
    labels: keys.map(k => yearMode.value ? mShort(k) : `${mShort(k)} ${k.slice(2, 4)}`),
    datasets: [{
      data: vals, borderRadius: 4, maxBarThickness: 28,
      backgroundColor: yearMode.value ? keys.map(k => k === f.month.value ? f.catColor(shown.value!.name) : `${f.catColor(shown.value!.name)}aa`) : keys.map(k => f.yearColor(yKey(k))),
    }],
  }
})
const chartOpts = { plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c: any) => zl(c.raw) } } }, scales: { x: { ticks: { maxRotation: 0, autoSkipPadding: 6 } } } }

const merchants = computed(() => f.byMerchant(scoped.value).slice(0, 6))
const recent = computed(() => [...scoped.value].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 8))

function showAll() {
  const c = shown.value!.name
  cat.value = null
  navigateTo({ path: '/transakcje', query: { cat: c, ...(yearMode.value ? {} : { all: '1' }) } })
}
</script>

<template>
  <Sheet v-model:open="open" :title="shown?.name" :description="yearMode ? `Rok ${f.year.value}` : 'Wszystkie lata'">
    <div v-if="shown" class="space-y-5">
      <div class="flex items-center gap-4">
        <CatIcon :cat="shown.name" size="lg" />
        <div class="min-w-0">
          <div class="text-3xl font-bold tabular-nums" :class="isIncome ? 'text-success' : 'text-highlighted'">{{ zl(total) }}</div>
          <div class="text-sm text-muted">{{ fmt(share * 100, 1) }}% {{ isIncome ? 'przychodów' : 'wydatków' }} · {{ scoped.length }} transakcji</div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="rounded-xl bg-elevated/60 p-3">
          <div class="text-xs text-muted">Średnio / miesiąc</div>
          <div class="font-semibold tabular-nums mt-0.5">{{ zl(total / months) }}</div>
          <div v-if="prevAvg" class="mt-1 flex items-center gap-1.5">
            <ChangeBadge :cur="total / months" :prev="prevAvg" :good-when-up="isIncome" />
            <span class="text-[11px] text-dimmed">vs {{ +f.year.value - 1 }}</span>
          </div>
        </div>
        <div class="rounded-xl bg-elevated/60 p-3">
          <div class="text-xs text-muted">Średnia transakcja</div>
          <div class="font-semibold tabular-nums mt-0.5">{{ scoped.length ? zl(total / scoped.length) : '–' }}</div>
        </div>
      </div>

      <div>
        <div class="text-xs uppercase tracking-wider text-muted font-medium mb-2">{{ yearMode ? 'Miesięcznie' : 'Miesięcznie – cała historia' }}</div>
        <AppChart type="bar" :data="chart" :options="chartOpts" height="h-44" />
      </div>

      <div v-if="merchants.length > 1">
        <div class="text-xs uppercase tracking-wider text-muted font-medium mb-1">{{ isIncome ? 'Od kogo' : 'Gdzie' }}</div>
        <div class="divide-y divide-default">
          <div v-for="m in merchants" :key="m.name" class="flex items-center justify-between gap-3 py-2 text-sm">
            <div class="min-w-0">
              <div class="truncate">{{ m.name }}</div>
              <div class="text-xs text-muted">{{ m.n }}× · śr. {{ zl(m.total / m.n) }}</div>
            </div>
            <div class="font-semibold tabular-nums whitespace-nowrap shrink-0">{{ zl(m.total) }}</div>
          </div>
        </div>
      </div>

      <div>
        <div class="text-xs uppercase tracking-wider text-muted font-medium mb-1">Ostatnie transakcje</div>
        <TxRow v-for="t in recent" :key="t.id" :tx="t" show-date />
        <UButton block color="neutral" variant="soft" class="mt-3" trailing-icon="i-lucide-chevron-right" @click="showAll">
          Wszystkie transakcje
        </UButton>
      </div>
    </div>
  </Sheet>
</template>
