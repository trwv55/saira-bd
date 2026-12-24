import { CONFIG } from './config'

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send'

interface SendArgs {
  toEmail: string
  subject: string
  message: string
}

async function sendEmail({ toEmail, subject, message }: SendArgs): Promise<void> {
  const res = await fetch(EMAILJS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: CONFIG.emailjsServiceId,
      template_id: CONFIG.emailjsTemplateId,
      user_id: CONFIG.emailjsPublicKey,
      template_params: {
        to_email: toEmail,
        subject,
        message,
      },
    }),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`EmailJS error ${res.status}: ${body}`)
  }
}

export async function sendLoginCode(code: string, toEmail: string): Promise<void> {
  if (CONFIG.showCodeInConsole) {
    console.info('[dev] Код доступа:', code)
  }
  // Пока отправка писем выключена (VITE_SEND_EMAIL=false) — код только в консоли.
  if (!CONFIG.sendEmailEnabled) return
  // Без ключа EmailJS (локальная отладка) просто пропускаем реальную отправку.
  if (!CONFIG.emailjsPublicKey) return

  await sendEmail({
    toEmail,
    subject: 'Твой код доступа',
    message: [
      '<p>Это твой код доступа к подарку:</p>',
      `<h2 style="letter-spacing:6px;font-size:28px">${code}</h2>`,
      '<p>Код действует 10 минут.</p>',
    ].join(''),
  })
}

export async function notifyVoucherUsed(): Promise<void> {
  // Без ключа EmailJS просто пропускаем реальную отправку.
  if (!CONFIG.emailjsPublicKey) return

  const amount = CONFIG.voucherAmount.toLocaleString('ru-RU')
  await sendEmail({
    toEmail: CONFIG.husbandEmail,
    subject: 'Ваучер использован 🎉',
    message: `<p>Твой подарок принят — ваучер на ${amount} ₽ использован.</p>`,
  })
}
