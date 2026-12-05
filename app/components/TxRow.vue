<script setup lang="ts">
import type { Tx } from '~/utils/types'

defineProps<{ tx: Tx, showDate?: boolean }>()
const { openTx } = useDetails()
</script>

<template>
  <button class="w-full flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-xl text-left hover:bg-elevated/60 active:bg-elevated transition-colors" @click="openTx(tx)">
    <CatIcon :cat="tx.cat" />
    <div class="flex-1 min-w-0">
      <div class="text-sm font-medium truncate">{{ tx.name }}</div>
      <div class="text-xs text-muted truncate">
        <template v-if="showDate">{{ dateShort(tx.date) }} {{ tx.date.slice(0, 4) }} · </template>{{ tx.cat }}
      </div>
    </div>
    <div
      class="text-sm font-semibold tabular-nums shrink-0"
      :class="tx.group === 'wewnetrzne' ? 'text-muted' : tx.amount < 0 ? 'text-highlighted' : 'text-success'"
    >
      {{ tx.amount > 0 ? '+' : '' }}{{ zl(tx.amount, 2) }}
    </div>
  </button>
</template>
