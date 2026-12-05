<script setup lang="ts">
const { settings } = useDetails()
const { includeOneOff, data } = useFinance()
const colorMode = useColorMode()

const modes = [
  { label: 'Ciemny', value: 'dark', icon: 'i-lucide-moon' },
  { label: 'Jasny', value: 'light', icon: 'i-lucide-sun' },
  { label: 'System', value: 'system', icon: 'i-lucide-monitor' },
]
const oneOffCats = computed(() => [...new Set((data.value?.txs ?? []).filter(t => t.group === 'jednorazowe').map(t => t.cat))].join(', '))
const mode = computed({ get: () => colorMode.preference, set: (v: string) => { colorMode.preference = v } })

function lock() {
  forgetKey()
  settings.value = false
  data.value = null
}
</script>

<template>
  <Sheet v-model:open="settings" title="Ustawienia">
    <div class="space-y-6">
      <InstallApp />

      <div class="rounded-xl border border-default p-4 space-y-2">
        <USwitch v-model="includeOneOff" label="Wliczaj wydatki jednorazowe" />
        <p class="text-xs text-muted leading-relaxed">
          {{ oneOffCats }}.
          Po wyłączeniu widać same koszty bieżące.
        </p>
      </div>

      <div class="space-y-2">
        <div class="text-sm font-medium">Motyw</div>
        <UTabs v-model="mode" :items="modes" :content="false" class="w-full" />
      </div>

      <div v-if="data" class="text-xs text-muted space-y-1">
        <div>Dane: {{ data.meta.from }} – {{ data.meta.to }} · {{ fmt(data.txs.length) }} transakcji</div>
        <div>Pliki: {{ data.meta.files.join(', ') }}</div>
        <div class="leading-relaxed pt-1">
          Nie są liczone jako przychody ani wydatki: przelewy między Twoimi rachunkami i na Twoje konta w innych bankach,
          kapitał lokat oraz przelewy natychmiast zwracane (np. z firmy).
        </div>
      </div>

      <UButton block color="error" variant="soft" icon="i-lucide-log-out" @click="lock">
        Zablokuj i zapomnij hasło na tym urządzeniu
      </UButton>
    </div>
  </Sheet>
</template>
