import { useState } from 'react'
import { Button, Field, inputClass } from '@/components/ui-lofi'
import { APP_NAME, ROLES, SHOW_DEMO_ACCOUNTS } from '@/config/variant'
import { users } from '@/data/users'
import { useAuth } from '@/lib/auth'

export function LoginView() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!login(email, password)) setError('Nieprawidłowy e-mail lub hasło.')
  }
  const fill = (u) => {
    setEmail(u.email)
    setPassword(u.password)
    setError('')
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-100 px-4 py-10">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center">
          <span className="rounded-md border-2 border-neutral-900 bg-white px-3 py-1 text-sm font-semibold">{APP_NAME}</span>
        </p>
        <form onSubmit={submit} noValidate className="grid gap-4 rounded-lg border border-neutral-300 bg-white p-6">
          <h1 className="text-xl font-semibold">Zaloguj się</h1>
          <Field label="E-mail">
            <input type="email" autoComplete="username" required className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Hasło">
            <input type="password" autoComplete="current-password" required className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {error && <p role="alert" className="text-sm font-medium text-neutral-900">{error}</p>}
          <Button type="submit" className="h-10">Zaloguj</Button>
        </form>

        {SHOW_DEMO_ACCOUNTS && (
          <section aria-labelledby="demo-title" className="mt-4 rounded-lg border border-dashed border-neutral-400 p-4 text-sm">
            <h2 id="demo-title" className="font-semibold">Konta demo</h2>
            <p className="mb-3 text-neutral-600">Aplikacja działa na fikcyjnych danych. Kliknij konto, żeby wypełnić formularz.</p>
            <ul className="grid gap-2">
              {users.filter((u) => u.demo).map((u) => (
                <li key={u.id}>
                  <button type="button" onClick={() => fill(u)} className="grid w-full gap-0.5 rounded-md border border-neutral-300 bg-white p-3 text-left hover:bg-neutral-50">
                    <strong className="font-medium">{ROLES[u.role].label}</strong>
                    <span className="break-all text-neutral-700">Login: {u.email}</span>
                    <span className="break-all text-neutral-700">Hasło: {u.password}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}
