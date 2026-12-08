import { campaignById, modelName, producerById, producerColor, producerTextColor } from '@/lib/data'
import { formatShortDate } from '@/lib/format'

export const isDraft = (c) => c?.status === 'Szkic' || c?.status === 'Do akceptacji'

/**
 * Pasek na osi czasu (components.md §3.6): 20 px, promień 4 px, tło w kolorze producenta, biały tekst.
 * Szkic: tło strony i przerywana ramka 2 px w kolorze producenta. Kliknięcie otwiera szczegóły nad widokiem.
 */
export function TimelineBar({ p, row, scale, onOpen }) {
  const { pct, total } = scale
  const c = campaignById[p.campaignId]
  const left = Math.max(0, pct(p.start))
  const right = Math.min(100, pct(p.end) + 100 / total)
  const name = producerById[p.producerId]?.name ?? '?'
  const model = modelName(p)
  const text = !p.campaignId && model ? `${name} · ${model}` : name
  const color = producerColor(p.producerId)
  const draft = isDraft(c)
  return (
    <button
      type="button"
      onClick={() => onOpen(p)}
      title={`${text}${c ? ` · ${c.name}` : ''} · ${formatShortDate(p.start)}–${formatShortDate(p.end)}${draft ? ` · ${c.status}` : ''}`}
      className={`absolute h-5 truncate rounded-xs px-1.5 text-left text-label font-medium hover:outline-2 hover:outline-foreground ${draft ? 'border-2 border-dashed bg-background text-foreground' : ''}`}
      style={{ left: `${left}%`, width: `${right - left}%`, top: 8 + row * 24, ...(draft ? { borderColor: color } : { background: color, color: producerTextColor(p.producerId) }) }}
    >
      {text}
    </button>
  )
}
