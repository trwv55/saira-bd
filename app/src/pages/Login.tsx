import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import HorizonBackground from '../components/HorizonBackground'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { setAuthed } from '../lib/storage'
import { sendLoginCode } from '../lib/email'
import {
  clearPendingCode,
  generateCode,
  isCodeValid,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_SECONDS,
  savePendingCode,
} from '../lib/code'

export default function Login() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [codeInput, setCodeInput] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [cooldown])

  async function deliverCode(toEmail: string): Promise<void> {
    const code = generateCode()
    savePendingCode(code)
    await sendLoginCode(code, toEmail)
    setCooldown(RESEND_COOLDOWN_SECONDS)
  }

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const normalized = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError('Введи корректную почту.')
      return
    }
    setBusy(true)
    try {
      await deliverCode(normalized)
      setAttempts(0)
      setStep('code')
    } catch {
      setError('Не удалось отправить код. Попробуй ещё раз.')
    } finally {
      setBusy(false)
    }
  }

  async function handleResend() {
    setError('')
    setBusy(true)
    try {
      await deliverCode(email.trim())
      setAttempts(0)
      setCodeInput('')
    } catch {
      setError('Не удалось отправить код.')
    } finally {
      setBusy(false)
    }
  }

  function handleCodeSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (isCodeValid(codeInput)) {
      clearPendingCode()
      setAuthed(true)
      navigate('/', { replace: true })
      return
    }
    const next = attempts + 1
    setAttempts(next)
    if (next >= MAX_ATTEMPTS) {
      setError('Слишком много неверных попыток. Запроси новый код.')
    } else {
      setError(`Неверный код. Осталось попыток: ${MAX_ATTEMPTS - next}`)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <HorizonBackground />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="hero-title text-5xl sm:text-6xl md:text-7xl">
          Сайра<span className="align-middle">♥</span>
          <br />с днём рождения
        </h1>

        <p className="mt-7 max-w-sm text-sm leading-relaxed text-white/80">
          Сияй так ярко, как этот космос над нами.
          <br />
          Сегодня весь мир — твой. ✨
        </p>

        {step === 'email' ? (
          <form onSubmit={handleEmailSubmit} className="mt-12 w-full max-w-xs space-y-3">
            <p className="text-xs uppercase tracking-[0.35em] text-white/70">авторизоваться</p>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="введи свою почту"
              autoComplete="email"
              required
              className="text-center"
            />
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Отправляем…' : 'Получить код'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleCodeSubmit} className="mt-12 w-full max-w-xs space-y-3">
            <p className="text-xs uppercase tracking-[0.35em] text-white/70">код из письма</p>
            <Input
              inputMode="numeric"
              maxLength={6}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              autoComplete="one-time-code"
              required
              className="text-center text-xl tracking-[0.5em]"
            />
            <Button type="submit" className="w-full">
              Войти
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleResend}
              disabled={busy || cooldown > 0}
              className="w-full text-white/70 hover:text-white"
            >
              {cooldown > 0 ? `Отправить код заново через ${cooldown} с` : 'Отправить код заново'}
            </Button>
          </form>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm text-rose-300">
            {error}
          </p>
        )}
      </div>
    </main>
  )
}
