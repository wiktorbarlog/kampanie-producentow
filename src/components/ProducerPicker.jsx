import { useState } from 'react'
import { toast } from 'sonner'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox'
import { activeProducers, producerById } from '@/lib/data'
import { addProducer, useStore } from '@/lib/store'
import { normalizeName } from '@/lib/text'

/**
 * Wybór producenta (Combobox) z opcją „+ Dodaj producenta „{nazwa}”” (kompendium §9, AC-8).
 * Nowy producent powstaje z samą nazwą i jest od razu wybrany. Duplikat (wielkość liter, polskie znaki) jest blokowany.
 */
export function ProducerPicker({ value, onChange, year, id, invalid, disabled }) {
  const producers = useStore((s) => s.producers)
  const [query, setQuery] = useState(producerById[value]?.name ?? '')
  const [error, setError] = useState('')
  const list = activeProducers(producers).map((p) => ({ value: p.id, label: p.name }))
  const q = query.trim()
  const exists = list.some((p) => normalizeName(p.label) === normalizeName(q))
  const items = [...list, ...(q && !exists ? [{ value: '__new__', label: `+ Dodaj producenta „${q}”`, name: q }] : [])]

  const select = (item) => {
    if (!item) return
    setError('')
    if (item.value === '__new__') {
      const res = addProducer({ name: item.name }, year)
      if (res.error) return setError(res.error)
      toast('Dodano producenta')
      setQuery(res.producer.name)
      onChange(res.producer.id)
      return
    }
    setQuery(item.label)
    onChange(item.value)
  }

  return (
    <div className="grid gap-1">
      <Combobox
        items={items}
        itemToStringLabel={(item) => (item.value === '__new__' ? item.name : item.label)}
        value={items.find((i) => i.value === value) ?? null}
        inputValue={query}
        onInputValueChange={(v, details) => {
          if (details?.reason === 'input-clear') return
          setQuery(v)
          setError('')
        }}
        onValueChange={select}
        disabled={disabled}
      >
        <ComboboxInput id={id} placeholder="Wybierz albo wpisz producenta" className="w-full" aria-invalid={invalid || !!error || undefined} />
        <ComboboxContent>
          <ComboboxEmpty>Brak producentów. Wpisz nazwę, żeby dodać.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item.value} value={item} className={item.value === '__new__' ? 'font-medium' : ''}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {error && <p role="alert" className="text-caption text-phase-warn-foreground">{error}</p>}
    </div>
  )
}
