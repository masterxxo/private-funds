<script setup lang="ts">
const f = useFinance()
const { openCat } = useDetails()

const stats = computed(() => f.years.value.map((y) => {
  const tx = f.txOfYear(y), nM = f.yearMonths(y)
  return { y, tx, nM, inc: f.incOf(tx), exp: f.expOf(tx), cur: f.curOf(tx), one: f.oneOffOf(tx), info: f.yearInfo(y), partial: f.isPartialYear(y) }
}))
// telefon: nazwa w osobnej linii, pod nią kolumny lat; od sm: jedna linia
const gridCols = computed(() => ({ '--cols': stats.value.length }))
const GRID = 'grid gap-x-2 grid-cols-[repeat(var(--cols),minmax(0,1fr))] sm:grid-cols-[minmax(0,1fr)_repeat(var(--cols),5.5rem)]'

function openYear(y: string) { f.setYear(y); navigateTo('/') }

// ---------- rok do roku (śr. mies.) ----------
const yoy = computed(() => {
  const S = stats.value
  const ds: any[] = [
    { label: 'Przychody', data: S.map(s => s.inc / s.nM), backgroundColor: '#34d399', borderRadius: 6, stack: 'i', maxBarThickness: 48 },
    { label: 'Bieżące', data: S.map(s => s.cur / s.nM), backgroundColor: '#f87171', borderRadius: 4, stack: 'e', maxBarThickness: 48 },
  ]
  if (f.includeOneOff.value) ds.push({ label: 'Jednorazowe', data: S.map(s => s.one / s.nM), backgroundColor: '#fb923c', borderRadius: 4, stack: 'e', maxBarThickness: 48 })
  return { labels: S.map(s => s.y + (s.partial ? '*' : '')), datasets: ds }
})
const yoyOpts = {
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (c: any) => `${c.dataset.label}: ${zl(c.raw)} / mies.` } } },
}

// ---------- linie miesięczne ----------
const overlay = computed(() => ({
  labels: MS,
  datasets: f.years.value.map(y => ({
    label: y, borderColor: f.yearColor(y), backgroundColor: f.yearColor(y), tension: 0.3, pointRadius: 2.5, borderWidth: 2,
    data: MS.map((_, i) => {
      const k = `${y}-${String(i + 1).padStart(2, '0')}`
      const tx = f.txOfMonth(k)
      return !tx.length || f.isPartialMonth(k) ? null : f.curOf(tx)
    }),
  })),
}))
const overlayOpts = {
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (c: any) => `${c.dataset.label}: ${c.raw == null ? '–' : zl(c.raw)}` } } },
  scales: { x: { ticks: { maxRotation: 0, autoSkip: false, font: { size: 10 } } } },
}

// ---------- kategorie × lata (śr. mies.) ----------
const catTable = computed(() => {
  const S = stats.value
  const per: Record<string, Record<string, number>> = {}
  S.forEach(s => s.tx.filter(f.isExp).forEach((t) => { (per[t.cat] ??= {})[s.y] = (per[t.cat]![s.y] || 0) - t.amount }))
  const rows = Object.keys(per).map(c => ({ c, vals: S.map(s => (per[c]![s.y] || 0) / s.nM), tot: S.reduce((x, s) => x + (per[c]![s.y] || 0), 0) }))
  rows.sort((a, b) => b.vals.reduce((x, v) => x + v, 0) - a.vals.reduce((x, v) => x + v, 0))
  return { rows, totals: S.map(s => rows.reduce((x, r) => x + (per[r.c]![s.y] || 0), 0) / s.nM) }
})
const incTable = computed(() => {
  const S = stats.value
  const per: Record<string, Record<string, number>> = {}
  S.forEach(s => s.tx.filter(f.isInc).forEach((t) => { (per[t.cat] ??= {})[s.y] = (per[t.cat]![s.y] || 0) + t.amount }))
  return Object.keys(per).map(c => ({ c, vals: S.map(s => per[c]![s.y] || 0) }))
    .sort((a, b) => b.vals.reduce((x, v) => x + v, 0) - a.vals.reduce((x, v) => x + v, 0))
})

// ---------- saldo – cała historia ----------
const balance = computed(() => {
  const b = f.data.value!.balances
  return {
    labels: b.map(x => x.date),
    datasets: [
      { label: 'Łącznie', data: b.map(x => x.main + x.savings), borderColor: '#a78bfa', backgroundColor: 'rgba(167,139,250,.15)', fill: true, tension: 0.25, pointRadius: 0, borderWidth: 2 },
      { label: 'Oszczędnościowy', data: b.map(x => x.savings), borderColor: '#34d399', tension: 0.25, pointRadius: 0, borderWidth: 1.25 },
      { label: 'Główny', data: b.map(x => x.main), borderColor: '#60a5fa', tension: 0.25, pointRadius: 0, borderWidth: 1.25 },
    ],
  }
})
const balanceOpts = {
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (c: any) => `${c.dataset.label}: ${zl(c.raw, 2)}` } } },
  scales: { x: { ticks: { maxRotation: 0, autoSkip: false, callback(this: any, v: number, i: number) {
    const d = this.getLabelForValue(v), p = i ? this.getLabelForValue(v - 1) : ''
    if (p && p.slice(0, 7) === d.slice(0, 7)) return null
    const m = +d.slice(5, 7)
    return m === 1 ? d.slice(0, 4) : (m === 7 ? mShort(d) : null)
  } } } },
}

const topAll = computed(() => f.txs.value.filter(f.isExp).sort((a, b) => a.amount - b.amount).slice(0, 10))
</script>

<template>
  <div class="space-y-4">
    <!-- karty lat: przewijane w bok na telefonie -->
    <div class="-mx-4 px-4 lg:mx-0 lg:px-0 flex lg:grid lg:grid-cols-3 gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-px-4">
      <button
        v-for="(s, i) in stats" :key="s.y"
        class="snap-start shrink-0 w-[82%] sm:w-[48%] lg:w-auto text-left rounded-2xl border border-default bg-muted/70 dark:bg-elevated/40 p-4 active:scale-[.98] transition-transform"
        :style="{ borderTop: `3px solid ${f.yearColor(s.y)}` }"
        @click="openYear(s.y)"
      >
        <div class="flex items-baseline justify-between">
          <span class="text-2xl font-bold">{{ s.y }}</span>
          <span class="text-xs text-muted">{{ s.info.from.slice(5) }} – {{ s.info.to.slice(5) }}{{ s.partial ? ' · niepełny' : '' }}</span>
        </div>
        <div class="mt-3 text-sm space-y-1.5">
          <div class="flex justify-between gap-2"><span class="text-muted">Przychody</span><span class="flex items-center gap-1.5"><ChangeBadge v-if="i" :cur="s.inc / s.nM" :prev="stats[i - 1]!.inc / stats[i - 1]!.nM" good-when-up /><b class="text-success tabular-nums">{{ zl(s.inc) }}</b></span></div>
          <div class="flex justify-between gap-2"><span class="text-muted">Wydatki</span><span class="flex items-center gap-1.5"><ChangeBadge v-if="i" :cur="s.exp / s.nM" :prev="stats[i - 1]!.exp / stats[i - 1]!.nM" /><b class="text-error tabular-nums">{{ zl(s.exp) }}</b></span></div>
          <div class="flex justify-between gap-2"><span class="text-muted">Bilans</span><b class="tabular-nums" :class="s.inc - s.exp >= 0 ? 'text-success' : 'text-error'">{{ zlSigned(s.inc - s.exp) }}</b></div>
          <div class="flex justify-between gap-2"><span class="text-muted">Bieżące / mies.</span><span class="flex items-center gap-1.5"><ChangeBadge v-if="i" :cur="s.cur / s.nM" :prev="stats[i - 1]!.cur / stats[i - 1]!.nM" /><span class="tabular-nums">{{ zl(s.cur / s.nM) }}</span></span></div>
          <div class="flex justify-between gap-2"><span class="text-muted">Saldo na koniec</span><span class="tabular-nums">{{ zl(s.info.endBalance) }}</span></div>
        </div>
      </button>
    </div>

    <div class="grid lg:grid-cols-2 gap-4">
      <Panel title="Rok do roku" subtitle="Średnio miesięcznie – lata mają różną długość">
        <AppChart type="bar" :data="yoy" :options="yoyOpts" height="h-64" />
      </Panel>
      <Panel title="Koszty bieżące miesiąc po miesiącu" subtitle="Każda linia to jeden rok">
        <AppChart type="line" :data="overlay" :options="overlayOpts" height="h-64" />
      </Panel>
    </div>

    <Panel title="Kategorie wydatków" subtitle="Średnio / mies. · zmiana r/r · dotknij, aby zobaczyć trend" flush>
      <div class="px-4 pb-2">
        <div :class="[GRID, 'text-[11px] text-muted font-medium py-2 border-b border-default']" :style="gridCols">
          <span class="max-sm:hidden">Kategoria</span>
          <span v-for="s in stats" :key="s.y" class="text-right">{{ s.y }}{{ s.partial ? '*' : '' }}</span>
        </div>
        <button
          v-for="r in catTable.rows" :key="r.c"
          :class="[GRID, 'w-full items-start gap-y-1 py-2 border-b border-default text-left hover:bg-elevated/50 active:bg-elevated']"
          :style="gridCols" @click="openCat(r.c, 'all')"
        >
          <span class="flex items-center gap-2 min-w-0 col-span-full sm:col-span-1">
            <CatIcon :cat="r.c" size="sm" />
            <span class="text-sm truncate">{{ r.c }}</span>
          </span>
          <span v-for="(v, i) in r.vals" :key="i" class="text-right">
            <span class="block text-xs sm:text-sm tabular-nums" :class="v ? '' : 'text-dimmed'">{{ v ? fmt(v) : '–' }}</span>
            <ChangeBadge v-if="i && v && r.vals[i - 1]" :cur="v" :prev="r.vals[i - 1]" class="!text-[10px] !px-1 !py-0" />
          </span>
        </button>
        <div :class="[GRID, 'gap-y-1 py-2.5 font-semibold text-sm']" :style="gridCols">
          <span class="col-span-full sm:col-span-1">Razem/mies.</span>
          <span v-for="(v, i) in catTable.totals" :key="i" class="text-right tabular-nums">{{ fmt(v) }}</span>
        </div>
      </div>
    </Panel>

    <div class="grid lg:grid-cols-2 gap-4">
      <Panel title="Źródła przychodów" subtitle="Suma za rok" flush>
        <div class="px-4 pb-2">
          <div :class="[GRID, 'text-[11px] text-muted font-medium py-2 border-b border-default']" :style="gridCols">
            <span class="max-sm:hidden">Źródło</span><span v-for="s in stats" :key="s.y" class="text-right">{{ s.y }}{{ s.partial ? '*' : '' }}</span>
          </div>
          <button
            v-for="r in incTable" :key="r.c" :class="[GRID, 'w-full items-center gap-y-1 py-2 border-b border-default text-left hover:bg-elevated/50']"
            :style="gridCols" @click="openCat(r.c, 'all')"
          >
            <span class="flex items-center gap-2 min-w-0 col-span-full sm:col-span-1"><CatIcon :cat="r.c" size="sm" /><span class="text-sm truncate">{{ r.c }}</span></span>
            <span v-for="(v, i) in r.vals" :key="i" class="text-right text-xs sm:text-sm tabular-nums" :class="v ? '' : 'text-dimmed'">{{ v ? fmt(v) : '–' }}</span>
          </button>
          <div :class="[GRID, 'gap-y-1 py-2.5 font-semibold text-sm']" :style="gridCols">
            <span class="col-span-full sm:col-span-1">Razem</span><span v-for="s in stats" :key="s.y" class="text-right tabular-nums">{{ fmt(s.inc) }}</span>
          </div>
        </div>
      </Panel>

      <Panel title="Największe wydatki" subtitle="Wszystkie lata">
        <TxRow v-for="t in topAll" :key="t.id" :tx="t" show-date />
      </Panel>
    </div>

    <Panel title="Saldo rachunków" subtitle="Cała historia">
      <AppChart type="line" :data="balance" :options="balanceOpts" height="h-60 sm:h-72" />
    </Panel>
  </div>
</template>
