export const MONTHS = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień']
export const MS = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru']
export const DOW = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd']

const nf = new Map<number, Intl.NumberFormat>()
export function fmt(v: number, d = 0) {
  if (!nf.has(d)) nf.set(d, new Intl.NumberFormat('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d }))
  return nf.get(d)!.format(v)
}
export const zl = (v: number, d = 0) => `${fmt(v, d)} zł`
export const zlSigned = (v: number, d = 0) => `${v > 0 ? '+' : ''}${zl(v, d)}`
/** Skrót do osi wykresów: 12,3k */
export const kfmt = (v: number) => Math.abs(v) >= 1000 ? `${fmt(v / 1000, Math.abs(v) >= 10000 ? 0 : 1)}k` : fmt(v)

export const mKey = (d: string) => d.slice(0, 7)
export const yKey = (d: string) => d.slice(0, 4)
export const mName = (k: string) => MONTHS[+k.slice(5, 7) - 1]!
export const mShort = (k: string) => MS[+k.slice(5, 7) - 1]!
export const daysBetween = (a: string, b: string) => Math.round((+new Date(b) - +new Date(a)) / 864e5) + 1

const df = new Intl.DateTimeFormat('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })
export const dateLong = (d: string) => df.format(new Date(d))
const dfs = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' })
export const dateShort = (d: string) => dfs.format(new Date(d))

export const PALETTE = ['#60a5fa', '#f87171', '#34d399', '#fbbf24', '#a78bfa', '#22d3ee', '#fb7185', '#4ade80', '#f97316', '#c084fc', '#2dd4bf', '#facc15',
  '#38bdf8', '#e879f9', '#a3e635', '#fca5a5', '#93c5fd', '#fdba74', '#86efac', '#d8b4fe', '#67e8f9', '#fde68a', '#f0abfc', '#bef264', '#94a3b8', '#cbd5e1', '#fecaca']
export const INCOME_PALETTE = ['#34d399', '#60a5fa', '#fbbf24', '#a78bfa', '#22d3ee', '#fb7185', '#f97316', '#4ade80', '#e879f9', '#94a3b8', '#fde68a', '#c084fc']
export const YEAR_COLORS = ['#a78bfa', '#60a5fa', '#34d399', '#fbbf24', '#f87171', '#22d3ee']
