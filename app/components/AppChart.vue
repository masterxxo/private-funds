<script setup lang="ts">
import { Chart as ChartJs } from 'vue-chartjs'
import type { ChartData, ChartOptions, ChartType } from 'chart.js'

const props = withDefaults(defineProps<{
  type: ChartType
  data: ChartData
  options?: ChartOptions
  height?: string
  width?: string
  /** Oś Y w formacie 12k */
  kAxis?: boolean
}>(), { height: 'h-64', width: 'w-full', kAxis: true })

const colorMode = useColorMode()
const dark = computed(() => colorMode.value === 'dark')

// Bazowe opcje dopasowane do motywu; scalane płytko z opcjami z propsów.
const merged = computed<ChartOptions>(() => {
  const text = dark.value ? '#8a97b5' : '#64748b'
  const grid = dark.value ? 'rgba(148,163,184,.10)' : 'rgba(100,116,139,.15)'
  const o: any = props.options ?? {}
  const axes = props.type === 'doughnut' || props.type === 'pie'
    ? {}
    : {
        scales: {
          x: { grid: { display: false }, ticks: { color: text }, border: { display: false }, ...o.scales?.x, ...(o.scales?.x?.ticks ? { ticks: { color: text, ...o.scales.x.ticks } } : {}) },
          y: { grid: { color: grid }, border: { display: false }, ...o.scales?.y,
            ticks: { color: text, ...(props.kAxis ? { callback: (v: number) => kfmt(v) } : {}), ...o.scales?.y?.ticks } },
        },
      }
  return {
    responsive: true,
    maintainAspectRatio: false,
    ...o,
    ...axes,
    plugins: {
      ...o.plugins,
      legend: { labels: { color: text }, ...o.plugins?.legend },
      tooltip: {
        backgroundColor: dark.value ? '#1c2745' : '#ffffff',
        titleColor: dark.value ? '#e7ecf7' : '#0f172a',
        bodyColor: dark.value ? '#cbd5e1' : '#334155',
        borderColor: dark.value ? '#2c3a60' : '#e2e8f0',
        borderWidth: 1,
        ...o.plugins?.tooltip,
      },
    },
  }
})
</script>

<template>
  <div :class="['relative', width, height]">
    <ClientOnly>
      <ChartJs :type="type" :data="data as any" :options="merged as any" />
    </ClientOnly>
  </div>
</template>
