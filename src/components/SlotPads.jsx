import { AlertTriangleIcon, MinusIcon, PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PromotionTag } from '@/components/ui-lofi'
import { isDraft } from '@/components/TimelineBar'
import { campaignById, modelName, producerById, producerColor, producerTextColor } from '@/lib/data'
import { formatShortDate } from '@/lib/format'

/** Siatka padów (components.md §3.8, wariant lg): zawija się sama, na telefonie 2 kolumny. */
export function SlotGrid({ children }) {
  return <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))]">{children}</div>
}

const base = 'relative flex min-w-0 flex-col items-start gap-1 rounded-lg p-3 text-left'

/**
 * Pad pozycji. Zajęty: wypełniony kolorem producenta (decyzja właściciela 07.12 zamiast paska z lewej).
 * Szkic: przerywana ramka w kolorze producenta. Kolizja: tło conflict z ikoną. Wolny: jasne tło i „Przypisz”.
 */
export function SlotPad({ position, items, compact = false, canAssign, onOpen }) {
  const height = compact ? 'min-h-20' : 'min-h-24'
  if (items.length === 0) {
    return (
      <div className={`${base} ${height} justify-between bg-background/60 ring-1 ring-border-subtle ring-inset ${canAssign && compact ? 'hover:bg-accent' : ''}`}>
        {/* Mały pad (macierz TOP 3 na desktopie): cały jest przyciskiem, bo „Przypisz” się nie mieści. */}
        {canAssign && compact && (
          <button type="button" onClick={() => onOpen({ position })} aria-label={`Pozycja ${position}: wolna, przypisz`} className="absolute inset-0 rounded-lg" />
        )}
        <span className="text-label text-muted-foreground">P{position} · Wolne</span>
        {canAssign && !compact && (
          <Button variant="ghost" size="sm" className="-ml-2" aria-label={`Pozycja ${position}: wolna, przypisz`} onClick={() => onOpen({ position })}>
            Przypisz
          </Button>
        )}
      </div>
    )
  }
  const conflict = items.length > 1
  const p = items[0]
  const c = campaignById[p.campaignId]
  const draft = isDraft(c)
  const filled = !conflict && !draft
  const color = producerColor(p.producerId)
  const muted = filled ? 'opacity-85' : 'text-muted-foreground'
  const names = items.map((x) => producerById[x.producerId].name)
  return (
    <div
      className={`${base} ${height} hover:opacity-90 ${conflict ? 'bg-conflict text-conflict-foreground' : draft ? 'border-2 border-dashed bg-background' : ''}`}
      style={filled ? { background: color, color: producerTextColor(p.producerId) } : draft ? { borderColor: color } : undefined}
    >
      {/* Cała karta jest klikalna. Ikona „i” leży nad przyciskiem, bo przycisków nie wolno zagnieżdżać. */}
      <button type="button" onClick={() => onOpen({ position, placement: p })} aria-label={`Pozycja ${position}: ${names.join(', ')}`} className="absolute inset-0 rounded-lg" />
      <span className={`flex items-center gap-1 text-label ${conflict ? '' : muted}`}>
        {conflict && <AlertTriangleIcon className="size-4 text-occ-conflict" />}
        P{position}
        {conflict && ' · Kolizja'}
      </span>
      <strong className="max-w-full truncate text-sm font-medium">{names.join(' / ')}</strong>
      {!compact && (
        <>
          <span className={`max-w-full truncate text-caption ${muted}`}>{modelName(p) || c?.name}</span>
          <span className={`font-mono text-num ${muted}`}>
            {formatShortDate(p.start)}–{formatShortDate(p.end)}
            {draft && ` · ${c.status}`}
          </span>
          {c && <PromotionTag promotion={c.promotion} inverted={filled} />}
        </>
      )}
    </div>
  )
}

/** „+ Dodaj pozycję” i „−” dla ostatniej pustej (formaty rozszerzalne, R-F2) albo wyłączony pad z limitem (Branding, R-F1). */
export function AddSlotPad({ extendable, onAdd, onRemove, limitHint }) {
  return extendable ? (
    <div className="grid min-h-24 gap-1.5">
      <button type="button" onClick={onAdd} className={`${base} flex-1 items-center justify-center border-2 border-dashed border-border text-sm text-foreground hover:bg-accent`}>
        <PlusIcon className="size-5" strokeWidth={1.5} />
        Dodaj pozycję
      </button>
      {onRemove && (
        <Button variant="ghost" size="sm" onClick={onRemove}>
          <MinusIcon /> Usuń ostatnią pustą
        </Button>
      )}
    </div>
  ) : (
    <button type="button" disabled title={limitHint} className={`${base} min-h-24 cursor-not-allowed items-center justify-center border-2 border-dashed border-border-subtle text-sm text-muted-foreground`}>
      <PlusIcon className="size-5" strokeWidth={1.5} />
      Dodaj pozycję
      <span className="text-caption">{limitHint}</span>
    </button>
  )
}
