import { InfoIcon } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

/** Ikona „i” z podpowiedzią. Popover zamiast tooltipa, bo działa też po tapnięciu na telefonie. */
export function InfoHint({ label, children, className = '' }) {
  return (
    <Popover>
      <PopoverTrigger aria-label={`Informacje: ${label}`} className={`inline-grid size-5 place-items-center rounded-full ${className || 'text-muted-foreground hover:text-foreground'}`}>
        <InfoIcon className="size-4" strokeWidth={1.5} />
      </PopoverTrigger>
      <PopoverContent className="text-sm">{children}</PopoverContent>
    </Popover>
  )
}
