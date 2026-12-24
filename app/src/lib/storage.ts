const AUTHED_KEY = 'authed'
const VOUCHER_USED_KEY = 'voucherUsed'

export function isAuthed(): boolean {
  return localStorage.getItem(AUTHED_KEY) === 'true'
}

export function setAuthed(value: boolean): void {
  if (value) localStorage.setItem(AUTHED_KEY, 'true')
  else localStorage.removeItem(AUTHED_KEY)
}

export function isVoucherUsed(): boolean {
  return localStorage.getItem(VOUCHER_USED_KEY) === 'true'
}

export function setVoucherUsed(value: boolean): void {
  if (value) localStorage.setItem(VOUCHER_USED_KEY, 'true')
  else localStorage.removeItem(VOUCHER_USED_KEY)
}
