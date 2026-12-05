import { useMediaQuery } from '@vueuse/core'
import type { Tx } from '~/utils/types'

/** Globalne panele (bottom sheet na telefonie, panel boczny na desktopie). */
export function useDetails() {
  const tx = useState<Tx | null>('detail:tx', () => null)
  const cat = useState<{ name: string, mode: 'year' | 'all' } | null>('detail:cat', () => null)
  const settings = useState<boolean>('detail:settings', () => false)

  return {
    tx, cat, settings,
    openTx: (t: Tx) => { tx.value = t },
    openCat: (name: string, mode: 'year' | 'all' = 'year') => { cat.value = { name, mode } },
  }
}

/** Kierunek paneli: od dołu na telefonie, z prawej na desktopie. */
export function useSheetDirection() {
  const desktop = useMediaQuery('(min-width: 1024px)')
  return computed(() => (desktop.value ? 'right' : 'bottom') as 'right' | 'bottom')
}
