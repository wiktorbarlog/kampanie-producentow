import { useState } from 'react'
import { pl } from 'react-day-picker/locale'
import { CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { formatDate } from '@/lib/format'

const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fromIso = (iso) => (iso ? new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) : undefined)

/** Wybór daty: przycisk z datą i kalendarz w popoverze. Wartość w formacie ISO „RRRR-MM-DD”. */
export function DatePicker({ value, defaultValue, onChange, id, disabled, className = 'w-full', ...props }) {
  const [inner, setInner] = useState(defaultValue ?? '')
  const [open, setOpen] = useState(false)
  const current = value ?? inner
  const pick = (d) => {
    if (!d) return
    const iso = toIso(d)
    setInner(iso)
    onChange?.(iso)
    setOpen(false)
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button id={id} variant="ghost" disabled={disabled} data-slot="input" className={`justify-start rounded-sm bg-field pl-[15px] text-sm font-normal hover:bg-accent ${className}`} aria-label={props['aria-label']}>
            <CalendarIcon />
            {current ? formatDate(current) : <span className="text-muted-foreground">Wybierz datę</span>}
          </Button>
        }
      />
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" locale={pl} selected={fromIso(current)} defaultMonth={fromIso(current)} onSelect={pick} />
      </PopoverContent>
    </Popover>
  )
}
