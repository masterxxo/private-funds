import type { FinanceData, Tx } from '~/utils/types'

/** Dane (po odszyfrowaniu) + globalne filtry + wspólne obliczenia. */
export function useFinance() {
  const data = useState<FinanceData | null>('data', () => null)
  const year = useState<string>('year', () => '')
  const month = useState<string>('month', () => '')
  const includeOneOff = useState<boolean>('oneOff', () => true)

  const txs = computed<Tx[]>(() => data.value?.txs ?? [])
  const years = computed(() => Object.keys(data.value?.meta.years ?? {}).sort())
  const yearInfo = (y: string) => data.value!.meta.years[y]!

  // ---------- predykaty ----------
  const counted = (t: Tx) => t.group === 'przychod' || t.group === 'biezace' || (t.group === 'jednorazowe' && includeOneOff.value)
  const isExp = (t: Tx) => t.amount < 0 && counted(t)
  const isInc = (t: Tx) => t.amount > 0 && counted(t)
  const sum = (arr: Tx[]) => arr.reduce((s, t) => s + t.amount, 0)
  const expOf = (arr: Tx[]) => -sum(arr.filter(isExp))
  const incOf = (arr: Tx[]) => sum(arr.filter(isInc))
  const curOf = (arr: Tx[]) => -sum(arr.filter(t => t.amount < 0 && t.group === 'biezace'))
  const oneOffOf = (arr: Tx[]) => -sum(arr.filter(t => t.amount < 0 && t.group === 'jednorazowe'))

  // ---------- okresy ----------
  const yearMonths = (y: string) => { const i = yearInfo(y); return daysBetween(i.from, i.to) / 30.44 }
  const yearDays = (y: string) => { const i = yearInfo(y); return daysBetween(i.from, i.to) }
  const isPartialYear = (y: string) => { const i = yearInfo(y); return !(i.from.endsWith('01-01') || i.from.endsWith('01-02')) || !i.to.endsWith('12-31') }

  const byMonth = computed(() => {
    const m = new Map<string, Tx[]>()
    for (const t of txs.value) { const k = mKey(t.date); if (!m.has(k)) m.set(k, []); m.get(k)!.push(t) }
    return m
  })
  const byYear = computed(() => {
    const m = new Map<string, Tx[]>()
    for (const t of txs.value) { const k = yKey(t.date); if (!m.has(k)) m.set(k, []); m.get(k)!.push(t) }
    return m
  })
  const txOfMonth = (k: string) => byMonth.value.get(k) ?? []
  const txOfYear = (y: string) => byYear.value.get(y) ?? []
  const monthsOfYear = (y: string) => [...byMonth.value.keys()].filter(k => k.startsWith(y)).sort()

  function isPartialMonth(k: string) {
    const i = yearInfo(yKey(k))
    const last = new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate()
    return (k === mKey(i.to) && +i.to.slice(8) < last - 1) || (k === mKey(i.from) && +i.from.slice(8) > 2)
  }
  function monthDays(k: string) {
    const i = yearInfo(yKey(k))
    let a = 1, b = new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate()
    if (k === mKey(i.from)) a = +i.from.slice(8)
    if (k === mKey(i.to)) b = +i.to.slice(8)
    return b - a + 1
  }

  // ---------- zakres wybrany w UI ----------
  const scopeTx = computed(() => month.value ? txOfMonth(month.value) : txOfYear(year.value))
  const scopeMonths = computed(() => month.value ? 1 : yearMonths(year.value))
  const scopeDays = computed(() => month.value ? monthDays(month.value) : yearDays(year.value))
  const scopeLabel = computed(() => month.value ? `${mName(month.value)} ${year.value}` : year.value)

  // ---------- kolory kategorii (stałe dla wszystkich lat) ----------
  const catColors = computed(() => {
    const out: Record<string, string> = {}
    const s: Record<string, number> = {}, si: Record<string, number> = {}
    for (const t of txs.value) {
      if (t.group === 'wewnetrzne') continue
      if (t.amount < 0) s[t.cat] = (s[t.cat] || 0) - t.amount
      else si[t.cat] = (si[t.cat] || 0) + t.amount
    }
    Object.entries(s).sort((a, b) => b[1] - a[1]).forEach(([c], i) => { out[c] = PALETTE[i % PALETTE.length]! })
    Object.entries(si).sort((a, b) => b[1] - a[1]).forEach(([c], i) => { out[c] ??= INCOME_PALETTE[i % INCOME_PALETTE.length]! })
    return out
  })
  const catColor = (c: string) => catColors.value[c] ?? '#64748b'
  const yearColor = (y: string) => YEAR_COLORS[years.value.indexOf(y) % YEAR_COLORS.length]!

  /** Sumy per kategoria, posortowane malejąco. */
  function byCategory(arr: Tx[]) {
    const o: Record<string, { total: number, n: number }> = {}
    for (const t of arr) { o[t.cat] ??= { total: 0, n: 0 }; o[t.cat]!.total += Math.abs(t.amount); o[t.cat]!.n++ }
    return Object.entries(o).map(([cat, v]) => ({ cat, ...v })).sort((a, b) => b.total - a.total)
  }
  function byMerchant(arr: Tx[]) {
    const o: Record<string, { total: number, n: number, cat: string }> = {}
    for (const t of arr) { o[t.name] ??= { total: 0, n: 0, cat: t.cat }; o[t.name]!.total += Math.abs(t.amount); o[t.name]!.n++ }
    return Object.entries(o).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.total - a.total)
  }

  /** Porównanie do poprzedniego roku (średnio mies.) albo do tego samego miesiąca rok wcześniej. */
  const previous = computed(() => {
    const py = String(+year.value - 1)
    if (!data.value?.meta.years[py]) return null
    if (month.value) {
      const pk = py + month.value.slice(4)
      const ptx = txOfMonth(pk)
      if (!ptx.length) return null
      const k = monthDays(month.value) / monthDays(pk)
      return { label: `vs ${mName(pk).toLowerCase()} ${py}`, inc: incOf(ptx), exp: expOf(ptx), cur: curOf(ptx) * k }
    }
    const ptx = txOfYear(py), k = yearMonths(year.value) / yearMonths(py)
    return { label: `vs ${py}`, inc: incOf(ptx) * k, exp: expOf(ptx) * k, cur: curOf(ptx) * k }
  })

  function setYear(y: string) { year.value = y; month.value = '' }

  return {
    data, year, month, includeOneOff, txs, years, yearInfo,
    counted, isExp, isInc, sum, expOf, incOf, curOf, oneOffOf,
    yearMonths, yearDays, isPartialYear, isPartialMonth, monthDays, monthsOfYear, txOfMonth, txOfYear,
    scopeTx, scopeMonths, scopeDays, scopeLabel, previous,
    catColor, yearColor, byCategory, byMerchant, setYear,
  }
}

/** Procentowa zmiana; goodWhenUp decyduje o kolorze. */
export function change(cur: number, prev: number | undefined | null, goodWhenUp: boolean) {
  if (!prev) return null
  const p = (cur - prev) / prev * 100
  const up = p > 0
  return { pct: p, label: `${up ? '▲' : '▼'} ${fmt(Math.abs(p), 0)}%`, color: (Math.abs(p) < 0.5 ? 'neutral' : (up === goodWhenUp ? 'success' : 'error')) as 'neutral' | 'success' | 'error' }
}
