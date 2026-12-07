import { Drawer } from '@/components/Drawer'
import { Button, Field, inputClass } from '@/components/ui-lofi'
import { TOP3_CLASSES } from '@/config/variant'
import { producers } from '@/data/mock'

/** Dodawanie producenta (makieta: formularz bez zapisu). */
export function AddProducerDrawer({ open, onClose }) {
  return (
    <Drawer open={open} title="Dodaj producenta" onClose={onClose} footer={<Button onClick={onClose}>Dodaj producenta</Button>}>
      <div className="grid max-w-xl gap-4">
        <Field label="Nazwa"><input className={inputClass} placeholder="np. Ondrix" /></Field>
        <Field label="Segment (domyślna klasa TOP 3)">
          <select className={inputClass} defaultValue="">
            <option value="">Wybierz segment…</option>
            {TOP3_CLASSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Grupa (opcjonalnie)">
          <select className={inputClass} defaultValue="">
            <option value="">Bez grupy</option>
            {producers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Ustalone warunki"><textarea className={`${inputClass} h-24 py-2`} /></Field>
        <div className="rounded-md border border-dashed border-neutral-400 bg-neutral-50 p-4 text-sm text-neutral-600">Kolor: tymczasowo z palety design systemu, docelowo kolor marki.</div>
      </div>
    </Drawer>
  )
}
