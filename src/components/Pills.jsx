import { CheckIcon, ClockIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

// Pigułki statusów (components.md §3.1–3.3). Kolory wyłącznie z tokenów status-*, invoice-*, phase-*.
const STATUS = {
  Szkic: 'bg-status-draft text-status-draft-foreground border border-dashed border-status-draft-border',
  'Do akceptacji': 'bg-status-review text-status-review-foreground',
  Zaakceptowany: 'bg-status-approved text-status-approved-foreground',
  'W realizacji': 'bg-status-active text-status-active-foreground',
  Zakończony: 'bg-status-done text-status-done-foreground',
  Rozliczony: 'bg-status-settled text-status-settled-foreground',
  Odrzucony: 'bg-status-rejected text-status-rejected-foreground border border-status-rejected-border',
}

/** Status kampanii. */
export function StatusPill({ status }) {
  return (
    <Badge className={STATUS[status] ?? ''}>
      {status === 'Rozliczony' && <CheckIcon />}
      {status}
    </Badge>
  )
}

const INVOICE = {
  brak: 'bg-invoice-none text-invoice-none-foreground',
  'do wystawienia': 'bg-invoice-pending text-invoice-pending-foreground',
  wystawiona: 'bg-invoice-issued text-invoice-issued-foreground',
  opłacona: 'bg-invoice-paid text-invoice-paid-foreground',
}

/** Status faktury. */
export function InvoicePill({ status }) {
  return (
    <Badge className={INVOICE[status] ?? ''}>
      {status === 'opłacona' && <CheckIcon />}
      {status}
    </Badge>
  )
}

/** Faza kampanii. „minęła data końca” dostaje ikonę i wyjaśnienie w title. */
export function PhasePill({ phase }) {
  const warn = phase === 'minęła data końca'
  return (
    <Badge
      title={warn ? 'Kampania minęła datę końca, a status nie jest zakończony ani rozliczony.' : undefined}
      className={`bg-transparent border ${warn ? 'border-phase-warn-border text-phase-warn-foreground' : 'border-phase-border text-phase-foreground'}`}
    >
      {warn && <ClockIcon />}
      {phase}
    </Badge>
  )
}
