<script setup lang="ts">
const { tx, openCat } = useDetails()
const { catColor } = useFinance()
const open = computed({ get: () => !!tx.value, set: (v) => { if (!v) tx.value = null } })

// zachowaj treść podczas animacji zamykania
const shown = ref(tx.value)
watch(tx, (t) => { if (t) shown.value = t })

const GROUP_LABEL: Record<string, string> = {
  biezace: 'Wydatek bieżący', jednorazowe: 'Wydatek jednorazowy', przychod: 'Przychód', wewnetrzne: 'Przelew własny (nie liczony)',
}
</script>

<template>
  <Sheet v-model:open="open" title="Szczegóły transakcji">
    <div v-if="shown" class="space-y-5">
      <div class="flex flex-col items-center text-center gap-2 pt-1">
        <CatIcon :cat="shown.cat" size="lg" />
        <div class="text-base font-medium">{{ shown.name }}</div>
        <div
          class="text-3xl font-bold tabular-nums"
          :class="shown.group === 'wewnetrzne' ? 'text-muted' : shown.amount < 0 ? 'text-highlighted' : 'text-success'"
        >
          {{ shown.amount > 0 ? '+' : '' }}{{ zl(shown.amount, 2) }}
        </div>
        <div class="text-sm text-muted first-letter:uppercase">{{ dateLong(shown.date) }} {{ shown.date.slice(0, 4) }}</div>
      </div>

      <dl class="rounded-xl border border-default divide-y divide-default text-sm">
        <div class="flex justify-between gap-4 p-3">
          <dt class="text-muted">Kategoria</dt>
          <dd>
            <button class="font-medium underline decoration-dotted underline-offset-4" :style="{ color: catColor(shown.cat) }" @click="openCat(shown.cat); tx = null">
              {{ shown.cat }}
            </button>
          </dd>
        </div>
        <div class="flex justify-between gap-4 p-3"><dt class="text-muted">Typ</dt><dd class="text-right">{{ GROUP_LABEL[shown.group] }}</dd></div>
        <div class="flex justify-between gap-4 p-3"><dt class="text-muted">Operacja</dt><dd class="text-right">{{ shown.kind }}</dd></div>
        <div class="flex justify-between gap-4 p-3"><dt class="text-muted">Rachunek</dt><dd>{{ shown.acc }}</dd></div>
        <div class="flex justify-between gap-4 p-3"><dt class="text-muted">Saldo po</dt><dd class="tabular-nums">{{ zl(shown.balance, 2) }}</dd></div>
        <div v-if="shown.desc" class="p-3">
          <dt class="text-muted mb-1">Opis</dt>
          <dd class="break-words">{{ shown.desc }}</dd>
        </div>
      </dl>
    </div>
  </Sheet>
</template>
