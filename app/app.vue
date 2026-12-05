<script setup lang="ts">
import type { FinanceData } from '~/utils/types'

const { data, year, years, includeOneOff } = useFinance()

const PREFS = 'funds:prefs'

function onUnlocked(d: FinanceData) {
  setExtraIcons(d.meta.catIcons)
  data.value = d
  const prefs = JSON.parse(localStorage.getItem(PREFS) || '{}')
  const ys = Object.keys(d.meta.years).sort()
  year.value = ys.includes(prefs.year) ? prefs.year : ys.at(-1)!
  if (typeof prefs.oneOff === 'boolean') includeOneOff.value = prefs.oneOff
}

watch([year, includeOneOff], () => {
  if (data.value) localStorage.setItem(PREFS, JSON.stringify({ year: year.value, oneOff: includeOneOff.value }))
})
</script>

<template>
  <UApp :toaster="null" :tooltip="{ delayDuration: 300 }">
    <LockScreen v-if="!data || !years.length" @unlocked="onUnlocked" />
    <NuxtLayout v-else>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
