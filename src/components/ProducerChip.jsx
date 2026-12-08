import { producerById, producerColor, producerTextColor } from '@/lib/data'

/** Styl tła w kolorze producenta. Paleta: biały tekst (≥ 4.5:1). Własny HEX: biały albo ciemny, co czytelniejsze. */
export const producerFill = (id) => ({ background: producerColor(id), color: producerTextColor(id) })

/** Nazwa producenta na pigułce wypełnionej jego kolorem. */
export function ProducerChip({ id, className = '' }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 font-medium ${className}`} style={producerFill(id)}>
      {producerById[id]?.name}
    </span>
  )
}
