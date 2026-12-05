<script setup lang="ts">
const f = useFinance()
const { openCat } = useDetails()
const { year, month } = f

const cards = computed(() => {
  const ms = f.monthsOfYear(year.value)
  const rows = ms.map((m) => {
    const tx = f.txOfMonth(m)
    const inc = f.incOf(tx), exp = f.expOf(tx)
    return { m, inc, exp, net: inc - exp, cur: f.curOf(tx), top: f.byCategory(tx.filter(f.isExp)).slice(0, 3),
      big: tx.filter(f.isExp).sort((a, b) => a.amount - b.amount)[0], partial: f.isPartialMonth(m) }
  })
  const max = Math.max(1, ...rows.map(r => Math.max(r.inc, r.exp)))
  return { rows: rows.reverse(), max }
})

function pick(m: string) { month.value = m; navigateTo('/') }

// ---------- tabela kategorie × miesiące ----------
const heat = computed(() => {
  const ms = f.monthsOfYear(year.value)
  const exp = f.txOfYear(year.value).filter(f.isExp)
  const cats = f.byCategory(exp).map(c => c.cat)
  const cell: Record<string, number> = {}
  exp.forEach((t) => { const key = `${t.cat}|${mKey(t.date)}`; cell[key] = (cell[key] || 0) - t.amount })
  const mt = Object.fromEntries(ms.map(m => [m, cats.reduce((s, c) => s + (cell[`${c}|${m}`] || 0), 0)]))
  const nM = f.yearMonths(year.value)
  return {
    ms, mt, nM,
    rows: cats.map(c => ({ c, vals: ms.map(m => cell[`${c}|${m}`] || 0), tot: ms.reduce((s, m) => s + (cell[`${c}|${m}`] || 0), 0) })),
  }
})
const alpha = (v: number, m: string) => heat.value.mt[m] ? Math.min(v / heat.value.mt[m]! * 2.2, 0.85) : 0
</script>

<template>
  <div class="space-y-4">
    <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
      <button
        v-for="r in cards.rows" :key="r.m"
        class="text-left rounded-2xl border p-4 transition-all active:scale-[.98] hover:border-primary/50"
        :class="month === r.m ? 'border-primary bg-primary/10' : 'border-default bg-muted/70 dark:bg-elevated/40'"
        @click="pick(r.m)"
      >
        <div class="flex items-center justify-between">
          <div class="font-semibold text-base">
            {{ mName(r.m) }} <span v-if="r.partial" class="text-xs text-muted font-normal">(niepełny)</span>
          </div>
          <UBadge :color="r.net >= 0 ? 'success' : 'error'" variant="soft" class="tabular-nums font-semibold">{{ zlSigned(r.net) }}</UBadge>
        </div>

        <div class="mt-3 space-y-1.5 text-sm">
          <div class="flex items-center gap-2">
            <span class="w-20 text-muted text-xs">Przychody</span>
            <div class="flex-1 h-2 rounded-full bg-accented/50 overflow-hidden"><div class="h-full rounded-full bg-emerald-400" :style="{ width: `${r.inc / cards.max * 100}%` }" /></div>
            <span class="w-24 text-right tabular-nums font-medium">{{ zl(r.inc) }}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-20 text-muted text-xs">Wydatki</span>
            <div class="flex-1 h-2 rounded-full bg-accented/50 overflow-hidden"><div class="h-full rounded-full bg-red-400" :style="{ width: `${r.exp / cards.max * 100}%` }" /></div>
            <span class="w-24 text-right tabular-nums font-medium">{{ zl(r.exp) }}</span>
          </div>
        </div>

        <div class="mt-3 flex flex-wrap gap-1.5">
          <span v-for="c in r.top" :key="c.cat" class="inline-flex items-center gap-1 text-[11px] rounded-full bg-elevated px-2 py-0.5">
            <UIcon :name="catIcon(c.cat)" class="size-3" :style="{ color: f.catColor(c.cat) }" />{{ c.cat }} · {{ zl(c.total) }}
          </span>
        </div>
        <div v-if="r.big" class="mt-2 text-xs text-muted truncate">Największy: {{ r.big.name }} – {{ zl(-r.big.amount) }}</div>
      </button>
    </div>

    <Panel title="Kategorie × miesiące" :subtitle="`Rok ${year} · przesuń w bok · dotknij kategorii`" flush>
      <div class="overflow-x-auto no-scrollbar">
        <table class="w-full text-xs tabular-nums border-separate border-spacing-0">
          <thead>
            <tr class="text-muted">
              <th class="sticky left-0 z-10 bg-muted dark:bg-[#121a31] text-left font-medium px-3 py-2 min-w-36">Kategoria</th>
              <th v-for="m in heat.ms" :key="m" class="text-right font-medium px-2 py-2">{{ mShort(m) }}{{ f.isPartialMonth(m) ? '*' : '' }}</th>
              <th class="text-right font-medium px-2 py-2">Suma</th>
              <th class="text-right font-medium px-3 py-2">Śr./mies.</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in heat.rows" :key="r.c" class="cursor-pointer" @click="openCat(r.c)">
              <td class="sticky left-0 z-10 bg-muted dark:bg-[#121a31] px-3 py-1.5 border-t border-default">
                <span class="flex items-center gap-2 max-w-40"><UIcon :name="catIcon(r.c)" class="size-3.5 shrink-0" :style="{ color: f.catColor(r.c) }" /><span class="truncate">{{ r.c }}</span></span>
              </td>
              <td
                v-for="(v, i) in r.vals" :key="i" class="text-right px-2 py-1.5 border-t border-default"
                :style="{ background: `rgba(248,113,113,${alpha(v, heat.ms[i]!).toFixed(3)})` }"
              >
                <span v-if="v">{{ fmt(v) }}</span><span v-else class="text-dimmed">–</span>
              </td>
              <td class="text-right px-2 py-1.5 border-t border-default font-semibold">{{ fmt(r.tot) }}</td>
              <td class="text-right px-3 py-1.5 border-t border-default text-muted">{{ fmt(r.tot / heat.nM) }}</td>
            </tr>
            <tr class="font-semibold">
              <td class="sticky left-0 z-10 bg-muted dark:bg-[#121a31] px-3 py-2 border-t border-default">Razem</td>
              <td v-for="m in heat.ms" :key="m" class="text-right px-2 py-2 border-t border-default">{{ fmt(heat.mt[m]!) }}</td>
              <td class="text-right px-2 py-2 border-t border-default">{{ fmt(Object.values(heat.mt).reduce((a, b) => a + b, 0)) }}</td>
              <td class="border-t border-default" />
            </tr>
          </tbody>
        </table>
      </div>
    </Panel>
  </div>
</template>
