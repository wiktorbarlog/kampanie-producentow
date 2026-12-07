import { useState } from 'react'
import { Drawer } from '@/components/Drawer'
import { Button, Field, inputClass } from '@/components/ui-lofi'
import { formatLabel } from '@/config/variant'
import { models, producers } from '@/data/mock'
import { useAuth } from '@/lib/auth'
import { modelName } from '@/lib/data'
import { removePlacement, savePlacement } from '@/lib/store'

/**
 * Pozycja w formatach „Nowe opony” i „Cena/jakość”: tylko producent i model opony.
 * slot = { formatId, position, placement?, start, end }. Nowa pozycja dostaje okres widoku (półrocze).
 */
export function SlotDialog({ slot, onClose }) {
  const { canEdit } = useAuth()
  const existing = slot.placement
  const [producerId, setProducerId] = useState(existing?.producerId ?? '')
  const [model, setModel] = useState(existing ? modelName(existing) : '')
  const [error, setError] = useState('')
  const sorted = [...producers].sort((a, b) => a.name.localeCompare(b.name, 'pl'))
  const suggestions = models.filter((m) => m.producerId === producerId)

  const save = () => {
    if (!producerId || !model.trim()) {
      setError('Wybierz producenta i wpisz model opony.')
      return
    }
    const known = models.find((m) => m.producerId === producerId && m.name.toLowerCase() === model.trim().toLowerCase())
    savePlacement({
      id: existing?.id ?? `s-${Date.now()}`,
      formatId: slot.formatId,
      position: slot.position,
      start: existing?.start ?? slot.start,
      end: existing?.end ?? slot.end,
      producerId,
      modelId: known?.id,
      modelName: known ? undefined : model.trim(),
    })
    onClose()
  }

  return (
    <Drawer
      open
      size="sm"
      title={`${formatLabel(slot.formatId)} · pozycja ${slot.position}`}
      onClose={onClose}
      footer={
        canEdit && (
          <>
            {existing && (
              <Button variant="outline" className="mr-auto" onClick={() => { removePlacement(existing.id); onClose() }}>
                Zwolnij pozycję
              </Button>
            )}
            <Button onClick={save}>Zapisz</Button>
          </>
        )
      }
    >
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); save() }}>
        <fieldset disabled={!canEdit} className="contents">
          <Field label="Producent">
            <select className={inputClass} value={producerId} onChange={(e) => { setProducerId(e.target.value); setError('') }}>
              <option value="">Wybierz producenta…</option>
              {sorted.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Model opony (bieżnik)">
            <input className={inputClass} list="slot-models" value={model} onChange={(e) => { setModel(e.target.value); setError('') }} placeholder="np. Nebula Core" />
            <datalist id="slot-models">
              {suggestions.map((m) => <option key={m.id} value={m.name} />)}
            </datalist>
          </Field>
        </fieldset>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" hidden />
      </form>
    </Drawer>
  )
}
