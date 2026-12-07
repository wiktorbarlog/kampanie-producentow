import { useState } from 'react'
import { toast } from 'sonner'
import { Drawer } from '@/components/Drawer'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field } from '@/components/ui-lofi'
import { TOP3_CLASSES } from '@/config/variant'
import { activeProducers } from '@/lib/data'
import { addProducer, useStore } from '@/lib/store'

/** Dodawanie producenta (kompendium §9, §11): nazwa, segment, grupa, warunki. Budżet startowy 0/0, faktura „brak”. */
export function AddProducerDrawer({ open, onClose, year }) {
  const producers = useStore((s) => s.producers)
  const [form, setForm] = useState({ name: '', segment: '', parent: '', terms: '' })
  const [error, setError] = useState('')
  const close = () => {
    setForm({ name: '', segment: '', parent: '', terms: '' })
    setError('')
    onClose()
  }
  const save = () => {
    const res = addProducer(form, year)
    if (res.error) {
      setError(res.error)
      document.getElementById('np-name')?.focus()
      return
    }
    toast('Dodano producenta')
    close()
  }
  return (
    <Drawer open={open} title="Dodaj producenta" onClose={close} footer={<Button onClick={save}>Dodaj producenta</Button>}>
      <form className="grid max-w-xl gap-4" noValidate onSubmit={(e) => { e.preventDefault(); save() }}>
        <Field label="Nazwa">
          <Input id="np-name" aria-invalid={!!error || undefined} placeholder="np. Ondrix" value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setError('') }} />
          {error && <span role="alert" className="text-caption text-phase-warn-foreground">{error}</span>}
        </Field>
        <Field label="Segment (domyślna klasa TOP 3)">
          <SelectField placeholder="Wybierz segment…" value={form.segment} options={TOP3_CLASSES} onChange={(v) => setForm({ ...form, segment: v })} />
        </Field>
        <Field label="Grupa (opcjonalnie)">
          <SelectField placeholder="Bez grupy" value={form.parent} options={[{ value: '', label: 'Bez grupy' }, ...activeProducers(producers).map((p) => ({ value: p.id, label: p.name }))]} onChange={(v) => setForm({ ...form, parent: v })} />
        </Field>
        <Field label={`Ustalone warunki ${year}`}><Textarea className="h-24" value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} /></Field>
        <button type="submit" hidden />
      </form>
    </Drawer>
  )
}
