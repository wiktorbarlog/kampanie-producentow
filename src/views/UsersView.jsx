import { useState } from 'react'
import { Drawer } from '@/components/Drawer'
import { Button, Field, PageTitle, inputClass } from '@/components/ui-lofi'
import { ROLES } from '@/config/variant'
import { users } from '@/data/users'
import { useAuth } from '@/lib/auth'
import { formatDate } from '@/lib/format'

export function UsersView() {
  const { user: me, canEdit } = useAuth()
  const [adding, setAdding] = useState(false)

  return (
    <>
      <PageTitle title="Użytkownicy">{canEdit && <Button onClick={() => setAdding(true)}>Dodaj użytkownika</Button>}</PageTitle>
      <dl className="mb-6 grid gap-2 text-sm sm:grid-cols-2">
        {Object.entries(ROLES).map(([id, r]) => (
          <div key={id} className="rounded-lg border border-neutral-300 p-3">
            <dt className="font-semibold">{r.label}</dt>
            <dd className="text-neutral-600">{r.hint}</dd>
          </div>
        ))}
      </dl>
      <div className="overflow-x-auto rounded-lg border border-neutral-300">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-neutral-100 text-left text-xs uppercase text-neutral-600">
            <tr>
              <th className="px-3 py-2 font-medium">Imię i nazwisko</th>
              <th className="px-3 py-2 font-medium">E-mail</th>
              <th className="px-3 py-2 font-medium">Rola</th>
              <th className="px-3 py-2 font-medium">Ostatnie logowanie</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-neutral-200">
                <td className="whitespace-nowrap px-3 py-3 font-medium">
                  {u.name}
                  {u.id === me.id && <span className="ml-2 rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-normal">to Ty</span>}
                </td>
                <td className="px-3 py-3">{u.email}</td>
                <td className="px-3 py-3">
                  {canEdit && u.id !== me.id ? (
                    <select aria-label={`Rola: ${u.name}`} className={`${inputClass} h-8 w-auto`} defaultValue={u.role}>
                      {Object.entries(ROLES).map(([id, r]) => <option key={id} value={id}>{r.label}</option>)}
                    </select>
                  ) : (
                    ROLES[u.role].label
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-3 tabular-nums">{u.lastLogin ? formatDate(u.lastLogin) : 'Zaproszenie wysłane'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Drawer open={adding} title="Dodaj użytkownika" onClose={() => setAdding(false)} footer={<Button onClick={() => setAdding(false)}>Wyślij zaproszenie</Button>}>
        <div className="grid max-w-xl gap-4">
          <Field label="Imię i nazwisko"><input className={inputClass} /></Field>
          <Field label="E-mail"><input type="email" className={inputClass} placeholder="imie@firma.example" /></Field>
          <Field label="Rola">
            <select className={inputClass} defaultValue="viewer">
              {Object.entries(ROLES).map(([id, r]) => <option key={id} value={id}>{r.label}</option>)}
            </select>
          </Field>
          <p className="rounded-md border border-dashed border-neutral-400 p-3 text-sm text-neutral-600">W makiecie zaproszenie nie jest wysyłane. Docelowo użytkownik dostanie e-mail z linkiem do ustawienia hasła.</p>
        </div>
      </Drawer>
    </>
  )
}
