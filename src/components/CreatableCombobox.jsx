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
      // Gdy w polu jest już wybrana wartość, lista pokazuje wszystkie opcje. Filtruje dopiero wpisywany tekst.
      filter={(item, query) => {
        const text = query.trim().toLowerCase()
        if (!text || options.some((o) => o.toLowerCase() === text)) return true
        return item.label.toLowerCase().includes(text)
      }}
      inputValue={value}
      // Zamknięcie listy (np. Esc) nie czyści pola: Base UI czyści je, gdy nie ma wybranej pozycji z listy.
      onInputValueChange={(v, details) => {
        if (details?.reason === 'input-clear') return
        onChange(v)
      }}
      onValueChange={(item) => item && onChange(item.value)}
    >
      <ComboboxInput id={id} placeholder={placeholder} className="w-full" aria-label={props['aria-label']} />
      <ComboboxContent className="min-w-60">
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
