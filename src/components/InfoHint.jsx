import { InfoIcon } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

/** Ikona „i” z podpowiedzią (kompendium §7): hover i fokus po 300 ms, tapnięcie na telefonie. Popover, bo sam tooltip nie działa dotykiem. */
export function InfoHint({ label, children, className = '' }) {
  return (
    <Popover>
      <PopoverTrigger openOnHover delay={300} aria-label={`Informacje: ${label}`} className={`inline-grid size-5 place-items-center rounded-full ${className || 'text-muted-foreground hover:text-foreground'}`}>
        <InfoIcon className="size-4" strokeWidth={1.5} />
      </PopoverTrigger>
      <PopoverContent className="text-sm">{children}</PopoverContent>
    </Popover>
  )
}
