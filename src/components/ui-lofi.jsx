// Proste elementy makiety lo-fi. Zostaną zastąpione komponentami shadcn/ui (etap 2) i stylem DS (etap 3).
import { PROMOTION_TYPES } from '@/config/variant'

export function PageTitle({ title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <h1 className="mr-auto text-2xl font-semibold">{title}</h1>
      {children}
    </div>
  )
}

export function Button({ variant = 'default', className = '', ...props }) {
  const styles = {
    default: 'bg-neutral-900 text-white',
    outline: 'border border-neutral-300 bg-white',
    ghost: 'hover:bg-neutral-100',
  }
  return <button type="button" className={`rounded-md px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`} {...props} />
}

export function Box({ title, aside, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-neutral-300 p-4 ${className}`}>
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
    <label className="grid gap-1 text-sm">
      <span className="text-neutral-600">{label}</span>
      {children}
    </label>
  )
}

export const inputClass = 'h-10 w-full min-w-0 rounded-md border border-neutral-300 bg-white px-3 text-sm'

export function StatusTag({ status }) {
  const draft = status === 'Szkic' || status === 'Do akceptacji'
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${draft ? 'border border-dashed border-neutral-500' : 'bg-neutral-200'}`}>
      {status}
    </span>
  )
}

/** Typ kampanii z ikoną „i”. W makiecie podpowiedź jest w atrybucie title. Docelowo Popover, który działa też po tapnięciu. */
export function PromotionTag({ promotion }) {
  const t = PROMOTION_TYPES[promotion?.type ?? 'none']
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-neutral-300 px-2 py-0.5 text-xs">
      {t.short}
      <span title={t.hint} aria-label={`Informacje: ${t.label}`} className="grid size-4 place-items-center rounded-full border border-neutral-400 text-[10px]">
        i
      </span>
    </span>
  )
}
