// Szyfruje .data/data.json -> public/data.enc (AES-256-GCM, klucz z hasła przez PBKDF2-SHA256).
// Hasło: zmienna środowiskowa FUNDS_PASSWORD albo pytanie w terminalu.
// Ten sam algorytm odszyfrowuje dane w przeglądarce (app/utils/crypto.ts).
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { webcrypto as crypto } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
import { gzipSync } from 'node:zlib'

const ITERATIONS = 600_000

async function askPassword() {
  if (process.env.FUNDS_PASSWORD) return process.env.FUNDS_PASSWORD
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const a = await rl.question('Hasło do dashboardu: ')
  const b = await rl.question('Powtórz hasło: ')
  rl.close()
  if (a !== b) throw new Error('Hasła się różnią')
  if (a.length < 8) throw new Error('Hasło musi mieć co najmniej 8 znaków')
  return a
}

const password = await askPassword()
const plain = gzipSync(await readFile(new URL('../.data/data.json', import.meta.url)))
const salt = crypto.getRandomValues(new Uint8Array(16))
const iv = crypto.getRandomValues(new Uint8Array(12))
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'],
)
const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain))
const b64 = u8 => Buffer.from(u8).toString('base64')
await mkdir(new URL('../public/', import.meta.url), { recursive: true })
await writeFile(new URL('../public/data.enc', import.meta.url), JSON.stringify({
  v: 1, kdf: 'PBKDF2-SHA256', iterations: ITERATIONS, gzip: true,
  salt: b64(salt), iv: b64(iv), data: b64(cipher),
}))
console.log(`OK: zaszyfrowano ${plain.length} B (gzip) -> public/data.enc`)
