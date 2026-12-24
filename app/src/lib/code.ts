const CODE_KEY = 'pendingCode'
const CODE_EXPIRES_KEY = 'pendingCodeExpiresAt'

const CODE_TTL_MS = 10 * 60 * 1000
const RESEND_COOLDOWN_MS = 60 * 1000

export const MAX_ATTEMPTS = 5
export const RESEND_COOLDOWN_SECONDS = RESEND_COOLDOWN_MS / 1000

export function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function savePendingCode(code: string): void {
  sessionStorage.setItem(CODE_KEY, code)
  sessionStorage.setItem(CODE_EXPIRES_KEY, String(Date.now() + CODE_TTL_MS))
}

export function isCodeValid(input: string): boolean {
  const code = sessionStorage.getItem(CODE_KEY)
  const expiresAt = Number(sessionStorage.getItem(CODE_EXPIRES_KEY))
  return Boolean(code) && input.trim() === code && Date.now() < expiresAt
}

export function clearPendingCode(): void {
  sessionStorage.removeItem(CODE_KEY)
  sessionStorage.removeItem(CODE_EXPIRES_KEY)
}
