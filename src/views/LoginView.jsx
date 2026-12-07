import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui-lofi'
import { APP_NAME, LOGO_SRC, ROLES, SHOW_DEMO_ACCOUNTS } from '@/config/variant'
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
    <main className="grid min-h-dvh place-items-center bg-muted px-4 py-10">
      <div className="w-full max-w-sm">
        <img src={LOGO_SRC} alt={APP_NAME} className="mx-auto mb-6 h-12 w-auto dark:invert" />
        <form onSubmit={submit} noValidate className="grid gap-4 rounded-lg border border-border bg-background p-6">
          <h1 className="text-xl font-semibold">Zaloguj się</h1>
          <Field label="E-mail">
            <Input type="email" autoComplete="username" required className="h-10" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Hasło">
            <Input type="password" autoComplete="current-password" required className="h-10" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {error && <p role="alert" className="text-sm font-medium text-foreground">{error}</p>}
          <Button type="submit" className="h-10">Zaloguj</Button>
        </form>

        {SHOW_DEMO_ACCOUNTS && (
          <section aria-labelledby="demo-title" className="mt-4 rounded-lg border border-dashed border-border p-4 text-sm">
            <h2 id="demo-title" className="font-semibold">Konta demo</h2>
            <p className="mb-3 text-muted-foreground">Aplikacja działa na fikcyjnych danych. Kliknij konto, żeby wypełnić formularz.</p>
            <ul className="grid gap-2">
              {users.filter((u) => u.demo).map((u) => (
                <li key={u.id}>
                  <button type="button" onClick={() => fill(u)} className="grid w-full gap-0.5 rounded-md border border-border bg-background p-3 text-left hover:bg-muted/50">
                    <strong className="font-medium">{ROLES[u.role].label}</strong>
                    <span className="break-all text-foreground/80">Login: {u.email}</span>
                    <span className="break-all text-foreground/80">Hasło: {u.password}</span>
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
