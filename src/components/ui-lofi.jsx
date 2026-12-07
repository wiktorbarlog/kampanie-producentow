// Elementy układu stron. Kontrolki pochodzą z shadcn/ui (components/ui), tu jest tylko kompozycja.
import { InfoHint } from '@/components/InfoHint'
import { Badge } from '@/components/ui/badge'
import { PROMOTION_TYPES } from '@/config/variant'

export function PageTitle({ title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <h1 className="mr-auto text-2xl font-semibold">{title}</h1>
      {children}
    </div>
  )
}

export function Box({ title, aside, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-border p-4 ${className}`}>
      {(title || aside) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {title && <h2 className="mr-auto font-semibold">{title}</h2>}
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
      <span className="text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

export function StatusTag({ status }) {
  const draft = status === 'Szkic' || status === 'Do akceptacji'
  return <Badge variant={draft ? 'outline' : 'secondary'} className={draft ? 'border-dashed' : ''}>{status}</Badge>
}

/** Typ kampanii z ikoną „i”. Podpowiedź otwiera się po kliknięciu lub tapnięciu. */
export function PromotionTag({ promotion, inverted = false }) {
  const t = PROMOTION_TYPES[promotion?.type ?? 'none']
  return (
    <span className="relative z-10 inline-flex items-center gap-0.5 whitespace-nowrap">
      <Badge variant="outline" className={inverted ? 'border-white/70 text-white' : ''}>{t.short}</Badge>
      <InfoHint label={t.label} className={inverted ? 'text-white/85 hover:text-white' : ''}>
        <strong className="block font-medium">{t.label}</strong>
        {t.hint}
      </InfoHint>
    </span>
  )
}
