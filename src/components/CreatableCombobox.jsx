import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox'

/**
 * Pole tekstowe z podpowiedziami (Combobox z shadcn/ui) i opcją „+ Dodaj „…””, gdy wpisanej wartości nie ma na liście.
 * value: tekst w polu. options: tablica tekstów.
 */
export function CreatableCombobox({ value, onChange, options, placeholder, addLabel = 'Dodaj', id, ...props }) {
  const q = value.trim()
  const exact = options.some((o) => o.toLowerCase() === q.toLowerCase())
  const items = [
    ...options.map((o) => ({ value: o, label: o })),
    ...(q && !exact ? [{ value: q, label: `+ ${addLabel} „${q}”`, create: true }] : []),
  ]
  return (
    <Combobox
      items={items}
      itemToStringLabel={(item) => item.value}
      inputValue={value}
      onInputValueChange={(v) => onChange(v)}
      onValueChange={(item) => item && onChange(item.value)}
    >
      <ComboboxInput id={id} placeholder={placeholder} className="w-full" aria-label={props['aria-label']} />
      <ComboboxContent>
        <ComboboxEmpty>Brak podpowiedzi. Wpisz nazwę.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item.label} value={item} className={item.create ? 'font-medium' : ''}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
