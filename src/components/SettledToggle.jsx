import { CheckIcon } from 'lucide-react'

/** Czy wyniki kampanii są rozliczone z producentem. Przycisk z napisem zamiast samego pola wyboru. */
export function SettledToggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      aria-label={label ? `${label}: ${checked ? 'rozliczone' : 'do rozliczenia'}` : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-caption font-medium disabled:cursor-default ${
        checked ? 'bg-foreground text-background' : 'border border-dashed border-muted-foreground text-muted-foreground hover:border-foreground hover:text-foreground'
      }`}
    >
      {checked && <CheckIcon className="size-3.5" />}
      {checked ? 'Rozliczone' : 'Do rozliczenia'}
    </button>
  )
}
