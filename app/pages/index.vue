<script setup lang="ts">
const f = useFinance()
const { openCat } = useDetails()
const { year, month } = f

// ---------- KPI ----------
const k = computed(() => {
  const tx = f.scopeTx.value
  const inc = f.incOf(tx), exp = f.expOf(tx), cur = f.curOf(tx)
  return { inc, exp, cur, net: inc - exp, nM: f.scopeMonths.value, days: f.scopeDays.value, n: tx.filter(t => t.group !== 'wewnetrzne').length }
})
const info = computed(() => f.yearInfo(year.value))
const prev = computed(() => f.previous.value)

// ---------- wykres miesięczny ----------
const months = computed(() => f.monthsOfYear(year.value))
const monthly = computed(() => {
  const ks = months.value
  const inc = ks.map(m => f.incOf(f.txOfMonth(m)))
  const cur = ks.map(m => f.curOf(f.txOfMonth(m)))
  const one = ks.map(m => f.oneOffOf(f.txOfMonth(m)))
  const dim = (c: string, m: string) => (!month.value || month.value === m ? c : `${c}55`)
  const ds: any[] = [
    { label: 'Przychody', data: inc, backgroundColor: ks.map(m => dim('#34d399', m)), stack: 'i', borderRadius: 5, maxBarThickness: 22 },
    { label: 'Bieżące', data: cur, backgroundColor: ks.map(m => dim('#f87171', m)), stack: 'e', borderRadius: 3, maxBarThickness: 22 },
  ]
  if (f.includeOneOff.value) ds.push({ label: 'Jednorazowe', data: one, backgroundColor: ks.map(m => dim('#fb923c', m)), stack: 'e', borderRadius: 3, maxBarThickness: 22 })
  ds.push({ label: 'Bilans', type: 'line', data: ks.map((_, i) => inc[i]! - cur[i]! - (f.includeOneOff.value ? one[i]! : 0)),
    borderColor: '#818cf8', backgroundColor: '#818cf8', tension: 0.35, pointRadius: 3, borderWidth: 2, order: -1 })
  return { labels: ks.map(m => mShort(m) + (f.isPartialMonth(m) ? '*' : '')), datasets: ds }
})
const monthlyOpts = computed(() => ({
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (c: any) => `${c.dataset.label}: ${zl(c.raw)}` } } },
  scales: { x: { ticks: { maxRotation: 0, autoSkip: false, font: { size: 10 } } } },
  onClick: (_: any, els: any[]) => { if (els.length) { const m = months.value[els[0].index]!; month.value = month.value === m ? '' : m } },
}))

// ---------- kategorie ----------
const cats = computed(() => f.byCategory(f.scopeTx.value.filter(f.isExp)))
const catTotal = computed(() => cats.value.reduce((s, c) => s + c.total, 0))

// ---------- topy ----------
const topTab = ref('exp')
const topTabs = [{ label: 'Wydatki', value: 'exp' }, { label: 'Przychody', value: 'inc' }, { label: 'Odbiorcy', value: 'merch' }]
const topExp = computed(() => f.scopeTx.value.filter(f.isExp).sort((a, b) => a.amount - b.amount).slice(0, 8))
const topInc = computed(() => f.scopeTx.value.filter(f.isInc).sort((a, b) => b.amount - a.amount).slice(0, 8))
const topMerch = computed(() => f.byMerchant(f.scopeTx.value.filter(f.isExp)).slice(0, 8))

// ---------- saldo ----------
const balance = computed(() => {
  const b = f.data.value!.balances.filter(x => yKey(x.date) === year.value)
  return {
    labels: b.map(x => x.date),
    datasets: [
      { label: 'Łącznie', data: b.map(x => x.main + x.savings), borderColor: '#a78bfa', backgroundColor: 'rgba(167,139,250,.15)', fill: true, tension: 0.25, pointRadius: 0, borderWidth: 2 },
      { label: 'Oszczędnościowy', data: b.map(x => x.savings), borderColor: '#34d399', tension: 0.25, pointRadius: 0, borderWidth: 1.5 },
      { label: 'Główny', data: b.map(x => x.main), borderColor: '#60a5fa', tension: 0.25, pointRadius: 0, borderWidth: 1.5 },
    ],
  }
})
const balanceOpts = {
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { title: (c: any) => c[0].label, label: (c: any) => `${c.dataset.label}: ${zl(c.raw, 2)}` } } },
  scales: { x: { ticks: { maxRotation: 0, autoSkip: false, callback(this: any, v: number, i: number) {
    const d = this.getLabelForValue(v), p = i ? this.getLabelForValue(v - 1) : ''
    return p && p.slice(0, 7) === d.slice(0, 7) ? null : mShort(d)
  } } } },
}

// ---------- dzień tygodnia ----------
const dow = computed(() => {
  const s = Array(7).fill(0), n = Array(7).fill(0)
  f.scopeTx.value.filter(t => t.amount < 0 && t.group === 'biezace').forEach((t) => { const d = (new Date(t.date).getDay() + 6) % 7; s[d] -= t.amount; n[d]++ })
  return { s, n }
})
const dowChart = computed(() => ({ labels: DOW, datasets: [{ data: dow.value.s, backgroundColor: '#60a5fa', borderRadius: 6, maxBarThickness: 32 }] }))
const dowOpts = computed(() => ({ plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c: any) => `${zl(c.raw)} · ${dow.value.n[c.dataIndex]} transakcji` } } } }))

// ---------- podsumowanie ----------
const summary = computed(() => {
  const y = year.value, tx = f.txOfYear(y), nM = f.yearMonths(y), nD = f.yearDays(y)
  const inc = f.incOf(tx), exp = f.expOf(tx), cur = f.curOf(tx)
  const full = f.monthsOfYear(y).filter(m => !f.isPartialMonth(m)).map(m => ({ m, cur: f.curOf(f.txOfMonth(m)) }))
  const cheap = [...full].sort((a, b) => a.cur - b.cur)[0], pricey = [...full].sort((a, b) => b.cur - a.cur)[0]
  const curCats = f.byCategory(tx.filter(t => t.amount < 0 && t.group === 'biezace'))
  const incs = f.byCategory(tx.filter(f.isInc))
  const oneCats = f.byCategory(tx.filter(t => t.amount < 0 && t.group === 'jednorazowe'))
  const g = (c: string) => curCats.find(x => x.cat === c)?.total ?? 0
  const py = String(+y - 1), ptx = f.txOfYear(py)
  const yoy = ptx.length ? { py, prev: f.curOf(ptx) / f.yearMonths(py), now: cur / nM } : null
  const nExp = tx.filter(t => t.amount < 0 && t.group !== 'wewnetrzne').length
  return { inc, exp, cur, nM, nD, cheap, pricey, curCats, incs, oneCats, g, yoy, nExp, info: f.yearInfo(y), partial: f.isPartialYear(y) }
})
</script>

<template>
  <div class="space-y-4">
    <InstallApp variant="banner" />
    <MonthStrip />

    <!-- KPI -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
      <div class="col-span-2 lg:col-span-1 rounded-2xl p-4 border border-primary/30 bg-gradient-to-br from-indigo-500/20 via-violet-500/10 to-transparent">
        <div class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted font-medium">
          <UIcon name="i-lucide-sparkles" class="size-3.5" />Bilans · {{ f.scopeLabel.value }}
        </div>
        <div class="mt-1.5 text-3xl font-bold tracking-tight" :class="k.net >= 0 ? 'text-success' : 'text-error'">{{ zlSigned(k.net) }}</div>
        <div class="text-xs text-muted mt-1">
          stopa oszczędności {{ k.inc ? fmt(k.net / k.inc * 100, 1) : 0 }}%
          <template v-if="!f.includeOneOff.value"> · bez jednorazowych</template>
        </div>
      </div>
      <KpiCard label="Przychody" icon="i-lucide-arrow-down-right" :value="zl(k.inc)" tone="pos" :hint="`śr. ${zl(k.inc / k.nM)} / mies.`"
               :cur="k.inc" :prev="prev?.inc" :prev-label="prev?.label" good-when-up />
      <KpiCard label="Wydatki" icon="i-lucide-arrow-up-right" :value="zl(k.exp)" tone="neg" :hint="`śr. ${zl(k.exp / k.nM)} / mies.`"
               :cur="k.exp" :prev="prev?.exp" :prev-label="prev?.label" />
      <KpiCard label="Bieżące" icon="i-lucide-shopping-cart" :value="zl(k.cur)" :hint="`${zl(k.cur / k.days)} dziennie`"
               :cur="k.cur" :prev="prev?.cur" :prev-label="prev?.label" />
      <KpiCard v-if="!month" label="Saldo kont" icon="i-lucide-piggy-bank" :value="zl(info.endBalance)"
               :hint="`${zlSigned(info.endBalance - info.startBalance)} w tym roku`" />
      <KpiCard v-else label="Transakcje" icon="i-lucide-list" :value="fmt(k.n)" :hint="`${zl(k.days ? k.exp / k.days : 0)} dziennie wydatków`" />
    </div>

    <div class="grid lg:grid-cols-3 gap-4">
      <Panel class="lg:col-span-2" title="Przychody i wydatki" :subtitle="`Rok ${year} · dotknij słupka, aby wybrać miesiąc`">
        <AppChart type="bar" :data="monthly" :options="monthlyOpts" height="h-64 sm:h-80 lg:h-[26rem]" />
      </Panel>

      <Panel :title="`Podsumowanie ${year}`" :subtitle="`${summary.info.from} – ${summary.info.to}${summary.partial ? ' · rok niepełny' : ''}`" icon="i-lucide-sparkles">
        <ul class="space-y-2.5 text-sm leading-relaxed">
          <li>Wpłynęło <b class="text-success">{{ zl(summary.inc) }}</b>, wydano <b class="text-error">{{ zl(summary.exp) }}</b>. Saldo kont: {{ zl(summary.info.startBalance) }} → <b>{{ zl(summary.info.endBalance) }}</b>.</li>
          <li v-if="summary.incs[0]">Główne źródło: <b>{{ summary.incs[0].cat }}</b>, {{ fmt(summary.incs[0].total / summary.inc * 100, 0) }}% wpływów.</li>
          <li>Koszty bieżące: <b>{{ zl(summary.cur / summary.nM) }}</b> / mies. ({{ zl(summary.cur / summary.nD) }} dziennie).</li>
          <li v-if="summary.yoy">
            Względem {{ summary.yoy.py }}:
            <b :class="summary.yoy.now > summary.yoy.prev ? 'text-error' : 'text-success'">
              {{ summary.yoy.now > summary.yoy.prev ? 'więcej' : 'mniej' }} o {{ fmt(Math.abs(summary.yoy.now / summary.yoy.prev - 1) * 100, 0) }}%
            </b>
            ({{ zl(summary.yoy.prev) }} → {{ zl(summary.yoy.now) }} / mies.).
          </li>
          <li v-if="summary.oneCats.length">Jednorazowe: {{ summary.oneCats.map(c => `${c.cat} ${zl(c.total)}`).join(', ') }}.</li>
          <li>Najwięcej: {{ summary.curCats.slice(0, 3).map(c => `${c.cat} (${zl(c.total)})`).join(', ') }}.</li>
          <li>Spożywcze ok. <b>{{ zl(summary.g('Spożywcze') / (summary.nD / 7)) }}</b> tygodniowo.</li>
          <li v-if="summary.cheap">Najtańszy miesiąc: <b>{{ mName(summary.cheap.m) }}</b> ({{ zl(summary.cheap.cur) }}), najdroższy: <b>{{ mName(summary.pricey!.m) }}</b> ({{ zl(summary.pricey!.cur) }}).</li>
          <li class="text-muted">{{ fmt(summary.nExp) }} wydatków, śr. {{ fmt(summary.nExp / summary.nD, 1) }} dziennie.</li>
        </ul>
      </Panel>

      <Panel title="Na co idą pieniądze" :subtitle="`${f.scopeLabel.value} · ${zl(catTotal)}`">
        <template #actions>
          <UButton to="/kategorie" size="xs" color="neutral" variant="ghost" trailing-icon="i-lucide-chevron-right">Wszystkie</UButton>
        </template>
        <CatRow
          v-for="c in cats.slice(0, 6)" :key="c.cat" :cat="c.cat" :total="c.total" :share="c.total / catTotal" :max="cats[0]!.total"
          :sub="`${zl(c.total / f.scopeMonths.value)} / mies.`" @select="openCat(c.cat)"
        />
      </Panel>

      <Panel title="Największe" :subtitle="f.scopeLabel.value">
        <UTabs v-model="topTab" :items="topTabs" :content="false" size="sm" class="mb-2" />
        <template v-if="topTab === 'exp'"><TxRow v-for="t in topExp" :key="t.id" :tx="t" show-date /></template>
        <template v-else-if="topTab === 'inc'"><TxRow v-for="t in topInc" :key="t.id" :tx="t" show-date /></template>
        <template v-else>
          <button v-for="m in topMerch" :key="m.name" class="w-full flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-xl text-left hover:bg-elevated/60" @click="openCat(m.cat)">
            <CatIcon :cat="m.cat" />
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium truncate">{{ m.name }}</div>
              <div class="text-xs text-muted">{{ m.n }}× · śr. {{ zl(m.total / m.n) }}</div>
            </div>
            <div class="text-sm font-semibold tabular-nums whitespace-nowrap shrink-0">{{ zl(m.total) }}</div>
          </button>
        </template>
      </Panel>

      <Panel title="Wydatki wg dnia tygodnia" subtitle="Tylko bieżące">
        <AppChart type="bar" :data="dowChart" :options="dowOpts" height="h-56" />
      </Panel>

      <Panel class="lg:col-span-3" title="Saldo rachunków" :subtitle="`Rok ${year}`">
        <AppChart type="line" :data="balance" :options="balanceOpts" height="h-56 sm:h-72" />
      </Panel>
    </div>
  </div>
</template>
