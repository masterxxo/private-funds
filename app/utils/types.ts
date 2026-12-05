export type Group = 'biezace' | 'jednorazowe' | 'przychod' | 'wewnetrzne'

export interface Tx {
  id: number
  date: string // YYYY-MM-DD
  acc: 'Główny' | 'Oszczędnościowy'
  kind: string
  name: string
  desc: string
  amount: number
  balance: number
  cat: string
  group: Group
}

export interface YearInfo {
  from: string
  to: string
  startBalance: number
  endBalance: number
}

export interface FinanceData {
  meta: {
    files: string[]
    from: string
    to: string
    years: Record<string, YearInfo>
    accounts: Record<string, string>
    catIcons?: Record<string, string>
  }
  txs: Tx[]
  balances: { date: string, main: number, savings: number }[]
}
