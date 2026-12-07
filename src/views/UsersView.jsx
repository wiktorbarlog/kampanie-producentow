import { useState } from 'react'
import { Drawer } from '@/components/Drawer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SelectField } from '@/components/SelectField'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Field, PageTitle } from '@/components/ui-lofi'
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
      <div className="rounded-lg border border-border">
        <Table className="min-w-[560px]">
          <TableHeader className="bg-muted text-xs uppercase">
            <TableRow>
              <TableHead>Imię i nazwisko</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Rola</TableHead>
              <TableHead>Ostatnie logowanie</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="whitespace-nowrap  font-medium">
                  {u.name}
                  {u.id === me.id && <Badge variant="secondary" className="ml-2">to Ty</Badge>}
                </TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  {canEdit && u.id !== me.id ? (
                    <SelectField aria-label={`Rola: ${u.name}`} className="w-32" defaultValue={u.role} options={Object.entries(ROLES).map(([id, r]) => ({ value: id, label: r.label }))} />
                  ) : (
                    ROLES[u.role].label
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap  tabular-nums">{u.lastLogin ? formatDate(u.lastLogin) : 'Zaproszenie wysłane'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Drawer open={adding} title="Dodaj użytkownika" onClose={() => setAdding(false)} footer={<Button onClick={() => setAdding(false)}>Wyślij zaproszenie</Button>}>
        <div className="grid max-w-xl gap-4">
          <Field label="Imię i nazwisko"><Input /></Field>
          <Field label="E-mail"><Input type="email" placeholder="imie@firma.example" /></Field>
          <Field label="Rola">
            <SelectField defaultValue="viewer" options={Object.entries(ROLES).map(([id, r]) => ({ value: id, label: r.label }))} />
          </Field>
          <p className="rounded-md border border-dashed border-neutral-400 p-3 text-sm text-neutral-600">W makiecie zaproszenie nie jest wysyłane. Docelowo użytkownik dostanie e-mail z linkiem do ustawienia hasła.</p>
        </div>
      </Drawer>
    </>
  )
}
