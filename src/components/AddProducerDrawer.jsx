import { Drawer } from '@/components/Drawer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SelectField } from '@/components/SelectField'
import { Textarea } from '@/components/ui/textarea'
import { Field } from '@/components/ui-lofi'
import { TOP3_CLASSES } from '@/config/variant'
import { producers } from '@/data/mock'

/** Dodawanie producenta (makieta: formularz bez zapisu). */
export function AddProducerDrawer({ open, onClose }) {
  return (
    <Drawer open={open} title="Dodaj producenta" onClose={onClose} footer={<Button onClick={onClose}>Dodaj producenta</Button>}>
      <div className="grid max-w-xl gap-4">
        <Field label="Nazwa"><Input placeholder="np. Ondrix" /></Field>
        <Field label="Segment (domyślna klasa TOP 3)">
          <SelectField placeholder="Wybierz segment…" defaultValue="" options={TOP3_CLASSES} />
        </Field>
        <Field label="Grupa (opcjonalnie)">
          <SelectField placeholder="Bez grupy" defaultValue="" options={producers.map((p) => ({ value: p.id, label: p.name }))} />
        </Field>
        <Field label="Ustalone warunki"><Textarea className="h-24" /></Field>
        <div className="rounded-md border border-dashed border-neutral-400 bg-neutral-50 p-4 text-sm text-neutral-600">Kolor: tymczasowo z palety design systemu, docelowo kolor marki.</div>
      </div>
    </Drawer>
  )
}
