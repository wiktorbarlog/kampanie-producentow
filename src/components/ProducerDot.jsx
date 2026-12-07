import { producerColor } from '@/lib/data'

/** Kropka w kolorze producenta. Kolor jest dodatkiem: obok zawsze stoi nazwa. */
export function ProducerDot({ id, className = '' }) {
  return <span aria-hidden className={`mr-2 inline-block size-2.5 flex-none rounded-full align-middle ${className}`} style={{ background: producerColor(id) }} />
}
