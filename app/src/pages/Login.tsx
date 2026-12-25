import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import HorizonBackground from '../components/HorizonBackground'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { setAuthed } from '../lib/storage'

// ФИКСИРОВАННЫЙ код доступа — поменяй здесь, если нужен другой
const ACCESS_CODE = '2612'

export default function Login() {
  const navigate = useNavigate()
  const [codeInput, setCodeInput] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (codeInput.trim() === ACCESS_CODE) {
      setAuthed(true)
      navigate('/', { replace: true })
      return
    }
    setError('Неверный код. Попробуй ещё раз.')
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <HorizonBackground />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="hero-title text-5xl sm:text-6xl md:text-7xl">
          Сайра<span className="align-middle">♥</span>
          <br />С Днём Рождения
        </h1>

        <p className="mt-7 max-w-sm text-lg leading-relaxed text-white">
          Ты сияешь так же ярко, как звёзды над нами.
        </p>

        <form onSubmit={handleSubmit} className="mt-12 w-full max-w-xs space-y-3">
          <Input
            inputMode="numeric"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, ''))}
            placeholder="введи код"
            autoComplete="off"
            required
            className="text-center text-xl tracking-[0.5em]"
          />
          <Button type="submit" className="w-full">
            Войти
          </Button>
        </form>

        {error && (
          <p role="alert" className="mt-4 text-sm text-rose-300">
            {error}
          </p>
        )}
      </div>
    </main>
  )
}
