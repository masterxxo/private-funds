// Odszyfrowanie public/data.enc (format z scripts/encrypt-data.mjs).
import type { FinanceData } from './types'

interface Envelope { v: number, iterations: number, gzip: boolean, salt: string, iv: string, data: string }

const KEY_STORAGE = 'funds:key'
const fromB64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0))
const toB64 = (u: Uint8Array) => btoa(String.fromCharCode(...u))

export async function fetchEnvelope(baseURL: string): Promise<Envelope> {
  const res = await fetch(`${baseURL}data.enc`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(navigator.onLine ? 'Brak pliku z danymi (data.enc)' : 'Brak połączenia i brak zapisanych danych')
  return res.json()
}

async function deriveRawKey(password: string, env: Envelope): Promise<Uint8Array> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromB64(env.salt), iterations: env.iterations, hash: 'SHA-256' }, base, 256)
  return new Uint8Array(bits)
}

async function decryptWithRaw(raw: Uint8Array, env: Envelope): Promise<FinanceData> {
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(env.iv) }, key, fromB64(env.data))
  let stream: ReadableStream = new Blob([plain]).stream()
  if (env.gzip) stream = stream.pipeThrough(new DecompressionStream('gzip'))
  return JSON.parse(await new Response(stream).text())
}

/** Odszyfrowuje hasłem. Rzuca błąd przy złym haśle. */
export async function unlockWithPassword(password: string, env: Envelope, remember: boolean): Promise<FinanceData> {
  const raw = await deriveRawKey(password, env)
  const data = await decryptWithRaw(raw, env) // AES-GCM wykryje złe hasło
  if (remember) localStorage.setItem(KEY_STORAGE, JSON.stringify({ salt: env.salt, key: toB64(raw) }))
  return data
}

/** Próba odblokowania zapamiętanym kluczem (ważny, dopóki dane nie zostaną ponownie zaszyfrowane). */
export async function unlockWithStoredKey(env: Envelope): Promise<FinanceData | null> {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY_STORAGE) || 'null')
    if (!stored || stored.salt !== env.salt) return null
    return await decryptWithRaw(fromB64(stored.key), env)
  }
  catch {
    return null
  }
}

export const forgetKey = () => localStorage.removeItem(KEY_STORAGE)
export const hasStoredKey = () => !!localStorage.getItem(KEY_STORAGE)
