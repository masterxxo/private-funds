<script setup lang="ts">
const f = useFinance()
const { openCat } = useDetails()

const kind = ref<'exp' | 'inc'>('exp')
const tabs = [{ label: 'Wydatki', value: 'exp', icon: 'i-lucide-arrow-up-right' }, { label: 'Przychody', value: 'inc', icon: 'i-lucide-arrow-down-right' }]

const list = computed(() => f.byCategory(f.scopeTx.value.filter(kind.value === 'exp' ? f.isExp : f.isInc)))
const total = computed(() => list.value.reduce((s, c) => s + c.total, 0))
const active = ref<number | null>(null)

const donut = computed(() => ({
  labels: list.value.map(c => c.cat),
  datasets: [{ data: list.value.map(c => c.total), backgroundColor: list.value.map(c => f.catColor(c.cat)), borderWidth: 0, hoverOffset: 6, spacing: 1 }],
}))
const donutOpts = computed(() => ({
  cutout: '70%',
  plugins: { legend: { display: false }, tooltip: { enabled: false } },
  onHover: (_: any, els: any[]) => { active.value = els.length ? els[0].index : null },
  onClick: (_: any, els: any[]) => { if (els.length) openCat(list.value[els[0].index]!.cat) },
}))
const center = computed(() => active.value != null && list.value[active.value]
  ? { label: list.value[active.value]!.cat, value: list.value[active.value]!.total }
  : { label: kind.value === 'exp' ? 'Wydatki' : 'Przychody', value: total.value })
</script>

<template>
  <div class="space-y-4">
    <MonthStrip />
    <UTabs v-model="kind" :items="tabs" :content="false" class="w-full sm:w-80" />

    <div class="grid lg:grid-cols-[380px_1fr] gap-4 items-start">
      <Panel class="lg:sticky lg:top-20">
        <div class="relative mx-auto size-[260px] mt-4">
          <AppChart type="doughnut" :data="donut" :options="donutOpts" height="h-[260px]" width="w-[260px]" :k-axis="false" />
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-10">
            <div class="text-xs text-muted line-clamp-2">{{ center.label }}</div>
            <div class="text-2xl font-bold tabular-nums">{{ zl(center.value) }}</div>
            <div v-if="active != null" class="text-xs text-muted">{{ fmt(center.value / total * 100, 1) }}%</div>
            <div v-else class="text-xs text-muted">{{ f.scopeLabel.value }}</div>
          </div>
        </div>
        <p class="text-center text-xs text-dimmed mt-3">Dotknij kategorii, aby zobaczyć szczegóły</p>
      </Panel>

      <Panel :title="`${list.length} kategorii`" :subtitle="`${f.scopeLabel.value}${!f.includeOneOff.value && kind === 'exp' ? ' · bez jednorazowych' : ''}`">
        <div class="lg:grid lg:grid-cols-2 lg:gap-x-6">
          <CatRow
            v-for="c in list" :key="c.cat" :cat="c.cat" :total="c.total" :share="c.total / total" :max="list[0]!.total"
            :sub="`${c.n}× · ${zl(c.total / f.scopeMonths.value)} / mies.`" @select="openCat(c.cat)"
          />
        </div>
        <div v-if="!list.length" class="py-10 text-center text-muted text-sm">Brak danych w tym okresie</div>
      </Panel>
    </div>
  </div>
</template>
