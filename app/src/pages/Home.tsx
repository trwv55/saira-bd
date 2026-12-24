import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import HorizonBackground from '../components/HorizonBackground'
import { Button } from '../components/ui/button'
import { CONFIG } from '../lib/config'
import { isVoucherUsed, setAuthed, setVoucherUsed } from '../lib/storage'
import { notifyVoucherUsed } from '../lib/email'

const formatAmount = (n: number) => `${n.toLocaleString('ru-RU')} ₽`

export default function Home() {
  const navigate = useNavigate()
  const [used, setUsed] = useState(isVoucherUsed())
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  async function handleUse() {
    if (used || busy) return
    setBusy(true)
    setNotice('')
    try {
      await notifyVoucherUsed()
      setVoucherUsed(true)
      setUsed(true)
      setNotice('Спасибо! Ваучер использован. 🎉')
    } catch {
      setNotice('Не удалось отправить уведомление. Попробуй ещё раз.')
    } finally {
      setBusy(false)
    }
  }

  function handleLogout() {
    setAuthed(false)
    navigate('/login', { replace: true })
  }

  return (
    <main className="relative">
      <HorizonBackground />

      <button
        type="button"
        onClick={handleLogout}
        className="fixed right-5 top-5 z-20 rounded-md px-3 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/10 hover:text-white"
      >
        Выйти
      </button>

      {/* Экран 1 — COSMOS как в референсе */}
      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="text-[66px] font-bold uppercase leading-none tracking-[0.15em] text-red-500 sm:text-[79px] md:text-[106px]">
          Космос
        </h1>
        <div className="mt-10 text-lg leading-relaxed text-white sm:mt-8 sm:text-xl">
          <p>Ты мой целый космос — безграничный и удивительный.</p>
          <p>Люблю тебя и восхищаюсь тобой каждый день!</p>
        </div>
        <div className="mt-16 flex flex-col items-center gap-2 text-white/50">
          <span className="text-xs uppercase tracking-[0.3em]">scroll</span>
          <span className="animate-bounce">↓</span>
        </div>
      </section>

      {/* Экран 2 — ваучер */}
      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="w-full max-w-[575px]">
          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-[#0c1224]/85 px-6 py-8 shadow-2xl sm:px-10 sm:py-12">
            {/* декоративный фон: свечения + праздничные эмодзи */}
            <div className="pointer-events-none absolute inset-0 z-0 select-none" aria-hidden="true">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-rose-500/20 blur-3xl" />
              <div className="absolute -bottom-12 -left-10 h-32 w-32 rounded-full bg-blue-500/15 blur-3xl" />
              <span className="absolute left-5 top-6 text-4xl opacity-40 -rotate-12 sm:text-5xl">🥳</span>
              <span className="absolute right-6 top-5 text-5xl opacity-35 rotate-12 sm:text-6xl">🎊</span>
              <span className="absolute left-10 top-1/2 text-3xl opacity-30 -rotate-6 sm:text-4xl">🎊</span>
              <span className="absolute right-10 top-1/2 text-3xl opacity-30 rotate-6 sm:text-4xl">🥳</span>
              <span className="absolute bottom-24 left-6 text-4xl opacity-35 rotate-6 sm:text-5xl">🕺</span>
              <span className="absolute bottom-20 right-8 text-5xl opacity-40 -rotate-12 sm:text-6xl">💃</span>
              <span className="absolute bottom-4 left-1/3 text-3xl opacity-30 rotate-12 sm:text-4xl">🎊</span>
              <span className="absolute bottom-5 right-1/3 text-2xl opacity-30 -rotate-6 sm:text-3xl">🥳</span>
            </div>

            {/* контент */}
            <div className="relative z-10">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-rose-200/80">ваучер</p>
              <p className="mt-3 text-5xl font-bold tracking-tight text-white sm:text-6xl md:text-7xl">
                {formatAmount(CONFIG.voucherAmount)}
              </p>
              <p className="mt-3 text-sm text-white/70 sm:text-base">на всё, что ты пожелаешь</p>

              <div className="my-6 border-t border-dashed border-white/20 sm:my-7" />

              {used ? (
                <div className="rounded-xl bg-emerald-500/15 px-4 py-3 text-sm font-medium text-emerald-200">
                  Использовано ✓
                </div>
              ) : (
                <Button type="button" onClick={handleUse} disabled={busy} size="lg" className="w-full">
                  {busy ? 'Отправляем…' : 'Использовать'}
                </Button>
              )}

              {notice && (
                <p role="status" className="mt-3 text-sm text-white/70">
                  {notice}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
