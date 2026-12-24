export const CONFIG = {
  wifeEmail: (import.meta.env.VITE_WIFE_EMAIL ?? '').trim().toLowerCase(),
  husbandEmail: (import.meta.env.VITE_HUSBAND_EMAIL ?? '').trim().toLowerCase(),
  emailjsServiceId: (import.meta.env.VITE_EMAILJS_SERVICE_ID ?? '').trim(),
  emailjsTemplateId: (import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '').trim(),
  emailjsPublicKey: (import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '').trim(),
  voucherAmount: Number(import.meta.env.VITE_VOUCHER_AMOUNT ?? 50000) || 50000,
  showCodeInConsole: import.meta.env.VITE_SHOW_CODE_IN_CONSOLE === 'true',
  sendEmailEnabled: import.meta.env.VITE_SEND_EMAIL === 'true',
}
