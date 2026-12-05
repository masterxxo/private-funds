// Ikony kategorii + wszystkie ikony używane przez aplikację i Nuxt UI.
// Lista trafia do nuxt.config (clientBundle), bo strona działa bez serwera i bez API Iconify.

export const CATEGORY_ICONS: Record<string, string> = {
  'Spożywcze': 'i-lucide-shopping-cart',
  'Gastronomia': 'i-lucide-utensils',
  'Rachunki i media': 'i-lucide-zap',
  'Ubezpieczenia': 'i-lucide-shield',
  'Dzieci i edukacja': 'i-lucide-graduation-cap',
  'Zakupy online': 'i-lucide-package',
  'Ubrania i obuwie': 'i-lucide-shirt',
  'Dom i ogród': 'i-lucide-sofa',
  'Zdrowie i uroda': 'i-lucide-heart-pulse',
  'Sport': 'i-lucide-dumbbell',
  'Subskrypcje i cyfrowe': 'i-lucide-repeat',
  'Transport i auto': 'i-lucide-car',
  'Kultura i rozrywka': 'i-lucide-ticket',
  'Podróże': 'i-lucide-plane',
  'Prezenty i przelewy do bliskich': 'i-lucide-gift',
  'Elektronika': 'i-lucide-smartphone',
  'Zwierzęta': 'i-lucide-paw-print',
  'Urzędy, podatki, opłaty': 'i-lucide-landmark',
  'Darowizny': 'i-lucide-hand-heart',
  'Raty i kredyty': 'i-lucide-credit-card',
  'Gotówka (wypłaty)': 'i-lucide-banknote',
  'Inne': 'i-lucide-circle-help',
  'Remonty i inwestycje w dom': 'i-lucide-hammer',
  'Inwestycje (XTB, fundusze)': 'i-lucide-trending-up',
  'Rozliczenia z firmą': 'i-lucide-briefcase',
  // przychody
  'Wynagrodzenie – etat': 'i-lucide-briefcase',
  'Świadczenia ZUS (800+, Dobry Start)': 'i-lucide-baby',
  'Zwrot podatku PIT': 'i-lucide-receipt',
  'Odszkodowania i polisy': 'i-lucide-shield-check',
  'Odsetki': 'i-lucide-percent',
  'Nagrody i konkursy': 'i-lucide-trophy',
  'Zwroty i refundacje': 'i-lucide-undo-2',
  'Przelewy od bliskich': 'i-lucide-users',
  'Inne wpływy': 'i-lucide-circle-help',
  // wewnętrzne
  'Przelew własny': 'i-lucide-arrow-left-right',
  'Wspólne konto w BS': 'i-lucide-arrow-left-right',
  'Własne konto zewnętrzne': 'i-lucide-arrow-left-right',
  'Lokata (kapitał)': 'i-lucide-piggy-bank',
  'Przelew zwrotny (firma)': 'i-lucide-arrow-left-right',
}

// Ikony kategorii z prywatnej konfiguracji (nazwy z nazwiskami) przychodzą w zaszyfrowanych danych (meta.catIcons)
const extraIcons: Record<string, string> = {}
export const setExtraIcons = (m: Record<string, string> = {}) => Object.assign(extraIcons, m)
export const catIcon = (c: string) => CATEGORY_ICONS[c] ?? extraIcons[c] ?? 'i-lucide-circle-help'

const APP_ICONS = [
  'layout-dashboard', 'chart-pie', 'calendar-days', 'list', 'chart-column', 'lock', 'lock-open', 'settings-2', 'sun', 'moon',
  'monitor', 'search', 'sliders-horizontal', 'x', 'arrow-up-right', 'arrow-down-right', 'wallet', 'piggy-bank', 'eye', 'eye-off',
  'fingerprint', 'log-out', 'chevron-right', 'chevron-left', 'chevron-down', 'chevron-up', 'check', 'loader-circle', 'filter',
  'calendar', 'sparkles', 'arrow-left', 'arrow-right', 'minus', 'plus', 'ellipsis', 'circle-alert', 'info', 'trending-down',
  'arrow-up-down', 'share', 'square-plus', 'download', 'circle-x', 'chevrons-left', 'chevrons-right', 'copy', 'copy-check', 'grip-vertical',
  // dla ikon z meta.catIcons (muszą być w bundlu)
  'send', 'building-2', 'user', 'users', 'heart', 'house', 'briefcase',
]

export const BUNDLED_ICONS = [...new Set([...Object.values(CATEGORY_ICONS), ...APP_ICONS.map(i => `i-lucide-${i}`)])]
