<script setup lang="ts">
// Instalacja PWA: Android/Chrome – systemowe okno instalacji; iOS – instrukcja (Safari nie ma takiego okna).
// variant="banner" – zamykana karta na Przeglądzie (pokazywana raz), variant="settings" – sekcja w ustawieniach.
const props = withDefaults(defineProps<{ variant?: 'banner' | 'settings' }>(), { variant: 'settings' })

const { $pwa } = useNuxtApp()
const baseURL = useRuntimeConfig().app.baseURL
const DISMISS = 'funds:install-dismissed'
const dismissed = ref(localStorage.getItem(DISMISS) === '1')

const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true
const ua = navigator.userAgent
const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const isIOSNonSafari = isIOS && /CriOS|FxiOS|EdgiOS/.test(ua)

const canPrompt = computed(() => !!$pwa?.showInstallPrompt)
const mode = computed<'installed' | 'prompt' | 'ios' | 'none'>(() =>
  standalone ? 'installed' : isIOS ? 'ios' : canPrompt.value ? 'prompt' : 'none')
const visible = computed(() => props.variant === 'settings' ? mode.value !== 'none' : !dismissed.value && (mode.value === 'prompt' || mode.value === 'ios'))

async function install() { await $pwa?.install() }
function dismiss() { dismissed.value = true; localStorage.setItem(DISMISS, '1'); $pwa?.cancelInstall?.() }
</script>

<template>
  <div v-if="visible" :class="variant === 'banner' ? 'rounded-2xl border border-primary/30 bg-gradient-to-br from-indigo-500/15 to-violet-500/5 p-4' : 'rounded-xl border border-default p-4'">
    <div class="flex items-start gap-3">
      <img :src="`${baseURL}icon-192.png`" alt="" class="size-11 rounded-xl shrink-0">
      <div class="flex-1 min-w-0">
        <div class="font-semibold text-sm">
          {{ mode === 'installed' ? 'Aplikacja zainstalowana' : 'Zainstaluj Finanse na telefonie' }}
        </div>

        <p v-if="mode === 'installed'" class="text-xs text-muted mt-0.5">Uruchamiasz dashboard jako aplikację. Działa też offline (ostatnio pobrane dane).</p>
        <p v-else-if="mode === 'prompt'" class="text-xs text-muted mt-0.5">Ikona na ekranie głównym, pełny ekran i dostęp offline.</p>
        <div v-else-if="mode === 'ios'" class="text-xs text-muted mt-1 space-y-1">
          <template v-if="isIOSNonSafari">Otwórz tę stronę w <b>Safari</b> – tylko tam da się dodać aplikację do ekranu głównego.</template>
          <template v-else>
            <div class="flex items-center gap-1.5">1. Stuknij <UIcon name="i-lucide-share" class="size-4 text-primary" /> <b>Udostępnij</b> na pasku Safari</div>
            <div class="flex items-center gap-1.5">2. Wybierz <UIcon name="i-lucide-square-plus" class="size-4 text-primary" /> <b>Do ekranu początkowego</b></div>
          </template>
        </div>

        <div v-if="mode === 'prompt' || (variant === 'banner' && mode === 'ios')" class="flex gap-2 mt-3">
          <UButton v-if="mode === 'prompt'" size="sm" icon="i-lucide-download" @click="install">Zainstaluj</UButton>
          <UButton v-if="variant === 'banner'" size="sm" color="neutral" variant="ghost" @click="dismiss">Nie teraz</UButton>
        </div>
      </div>
      <UIcon v-if="mode === 'installed'" name="i-lucide-check" class="size-5 text-success shrink-0" />
    </div>
  </div>
</template>
