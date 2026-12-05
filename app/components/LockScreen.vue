<script setup lang="ts">
const emit = defineEmits<{ unlocked: [data: import('~/utils/types').FinanceData] }>()

const password = ref('')
const remember = ref(true)
const show = ref(false)
const loading = ref(false)
const error = ref('')
const checking = ref(true)
const baseURL = useRuntimeConfig().app.baseURL
let envelope: Awaited<ReturnType<typeof fetchEnvelope>> | null = null

onMounted(async () => {
  try {
    envelope = await fetchEnvelope(baseURL)
    const data = await unlockWithStoredKey(envelope)
    if (data) return emit('unlocked', data)
  }
  catch (e: any) {
    error.value = e?.message ?? 'Nie udało się pobrać danych'
  }
  checking.value = false
})

async function submit() {
  if (!envelope || !password.value) return
  loading.value = true
  error.value = ''
  try {
    const data = await unlockWithPassword(password.value, envelope, remember.value)
    emit('unlocked', data)
  }
  catch {
    error.value = 'Nieprawidłowe hasło'
    password.value = ''
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-dvh flex items-center justify-center p-6 pt-safe pb-safe">
    <div v-if="checking" class="flex flex-col items-center gap-3 text-muted">
      <UIcon name="i-lucide-loader-circle" class="size-8 animate-spin" />
      <span class="text-sm">Ładowanie…</span>
    </div>

    <form v-else class="w-full max-w-sm space-y-6" @submit.prevent="submit">
      <div class="flex flex-col items-center text-center gap-3">
        <div class="size-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <UIcon name="i-lucide-wallet" class="size-8 text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold">Finanse</h1>
          <p class="text-sm text-muted mt-1">Dane są zaszyfrowane. Podaj hasło, aby je odczytać.</p>
        </div>
      </div>

      <UFormField :error="error || undefined">
        <UInput
          v-model="password"
          :type="show ? 'text' : 'password'"
          placeholder="Hasło"
          size="xl"
          icon="i-lucide-lock"
          autocomplete="current-password"
          autofocus
          class="w-full"
          :ui="{ trailing: 'pe-1' }"
        >
          <template #trailing>
            <UButton
              color="neutral" variant="link" size="sm"
              :icon="show ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :aria-label="show ? 'Ukryj hasło' : 'Pokaż hasło'"
              @click="show = !show"
            />
          </template>
        </UInput>
      </UFormField>

      <USwitch v-model="remember" label="Zapamiętaj na tym urządzeniu" />

      <UButton type="submit" block size="xl" :loading="loading" :disabled="!password" icon="i-lucide-lock-open">
        Odblokuj
      </UButton>

      <p class="text-xs text-center text-dimmed">
        Odszyfrowanie odbywa się wyłącznie na tym urządzeniu.
      </p>
    </form>
  </div>
</template>
