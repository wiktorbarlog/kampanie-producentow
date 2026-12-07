import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

/**
 * Lista wyboru z shadcn/ui (Base UI). options: [{ value, label }] albo tablica tekstów.
 * Kontrolowana (value + onChange) albo niekontrolowana (defaultValue). Pusta wartość = placeholder.
 */
export function SelectField({ options, value, defaultValue, onChange, placeholder = 'Wybierz…', id, className = 'w-full', ...props }) {
  const items = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  const toInner = (v) => (v === '' || v == null ? null : v)
  return (
    <Select
      items={items}
      value={value === undefined ? undefined : toInner(value)}
      defaultValue={defaultValue === undefined ? undefined : toInner(defaultValue)}
      onValueChange={(v) => onChange?.(v ?? '')}
      {...props}
    >
      <SelectTrigger id={id} className={className} aria-label={props['aria-label']}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
