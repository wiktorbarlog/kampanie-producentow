// Elementy układu stron. Kontrolki pochodzą z shadcn/ui (components/ui), tu jest tylko kompozycja.
import { InfoHint } from '@/components/InfoHint'
import { Badge } from '@/components/ui/badge'
import { PROMOTION_TYPES } from '@/config/variant'

export function PageTitle({ title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <h1 className="mr-auto text-h1">{title}</h1>
      {children}
    </div>
  )
}

export function Box({ title, aside, children, className = '' }) {
  return (
    // Karta (components.md §2.4): tło card, bez ramki i cienia. Pola w karcie dostają tło field-on-card.
    <section className={`rounded-xl bg-card p-card text-card-foreground **:data-[slot=input]:bg-field-on-card **:data-[slot=textarea]:bg-field-on-card **:data-[slot=select-trigger]:bg-field-on-card **:data-[slot=input-group]:bg-field-on-card ${className}`}>
      {(title || aside) && (
        <div className="mb-[15px] flex flex-wrap items-center gap-2">
          {title && <h2 className="mr-auto text-h3">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

export function Field({ label, children }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="text-label text-muted-foreground uppercase">{label}</span>
      {children}
    </label>
  )
}

/** Typ kampanii z ikoną „i”. Podpowiedź otwiera się po kliknięciu lub tapnięciu. */
export function PromotionTag({ promotion, inverted = false }) {
  const t = PROMOTION_TYPES[promotion?.type ?? 'none']
  return (
    <span className="relative z-10 inline-flex items-center gap-0.5 whitespace-nowrap">
      <Badge variant="outline" className={inverted ? 'border-current/70 text-current' : ''}>{t.short}</Badge>
      <InfoHint label={t.label} className={inverted ? 'text-current opacity-85 hover:opacity-100' : ''}>
        <strong className="block font-medium">{t.label}</strong>
        {t.hint}
      </InfoHint>
    </span>
  )
}
