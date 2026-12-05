import { Chart, registerables } from 'chart.js'

export default defineNuxtPlugin(() => {
  Chart.register(...registerables)
  Chart.defaults.font.family = 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif'
  Chart.defaults.font.size = 11
  Chart.defaults.plugins.legend.labels.boxWidth = 10
  Chart.defaults.plugins.legend.labels.boxHeight = 10
  Chart.defaults.plugins.legend.labels.useBorderRadius = true
  Chart.defaults.plugins.legend.labels.borderRadius = 3
  Chart.defaults.plugins.tooltip.padding = 10
  Chart.defaults.plugins.tooltip.cornerRadius = 10
  Chart.defaults.plugins.tooltip.boxPadding = 4
  Chart.defaults.animation = { duration: 350 }
})
