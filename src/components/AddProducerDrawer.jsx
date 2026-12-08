import { useState } from 'react'
import { toast } from 'sonner'
import { Drawer } from '@/components/Drawer'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field } from '@/components/ui-lofi'
import { TOP3_CLASSES } from '@/config/variant'
import { activeProducers, textOn } from '@/lib/data'
import { addProducer, useStore } from '@/lib/store'
import { normalizeHex } from '@/lib/text'

/** Dodawanie producenta (kompendium §9, §11): nazwa, kolor (HEX, opcjonalnie), segment, grupa, warunki. Budżet startowy 0/0, faktura „brak”. */
const EMPTY = { name: '', color: '', segment: '', parent: '', terms: '' }

export function AddProducerDrawer({ open, onClose, year }) {
  const producers = useStore((s) => s.producers)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [colorError, setColorError] = useState('')
  const hex = normalizeHex(form.color)
  const on = hex && textOn(hex)
  const close = () => {
    setForm(EMPTY)
    setError('')
    setColorError('')
    onClose()
  }
  const save = () => {
    const res = addProducer(form, year)
    if (res.error) {
      if (res.field === 'color') {
        setColorError(res.error)
        document.getElementById('np-color')?.focus()
      } else {
        setError(res.error)
        document.getElementById('np-name')?.focus()
      }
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
        <Field label="Kolor (HEX, opcjonalnie)">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="color"
              aria-label="Wybierz kolor z próbnika"
              value={hex ?? '#0022b1'}
              onChange={(e) => { setForm({ ...form, color: e.target.value.toUpperCase() }); setColorError('') }}
              className="size-10 flex-none cursor-pointer rounded-md border border-border bg-transparent p-1"
            />
            <Input id="np-color" className="w-36 font-mono" maxLength={7} placeholder="#1A73E8" aria-invalid={!!colorError || undefined}
              value={form.color} onChange={(e) => { setForm({ ...form, color: e.target.value }); setColorError('') }} />
            {hex && (
              <span className="rounded-full px-3 py-1 text-sm font-medium" style={{ background: hex, color: on.color }}>
                {form.name.trim() || 'Podgląd'}
              </span>
            )}
          </div>
          {colorError ? (
            <span role="alert" className="text-caption text-phase-warn-foreground">{colorError}</span>
          ) : hex && on.contrast < 4.5 ? (
            <span className="text-caption text-phase-warn-foreground">Słaby kontrast tekstu ({on.contrast.toFixed(1)}:1). Wybierz ciemniejszy albo jaśniejszy kolor.</span>
          ) : (
            <span className="text-caption text-muted-foreground">Puste pole: kolor z palety, dobrany automatycznie. Tekst na kolorze (biały albo ciemny) dobiera się sam.</span>
          )}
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
