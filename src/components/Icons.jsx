import { useId } from 'react'
import tireUrl from '@/assets/tire.svg'

// Ikony sezonów (Material Symbols „sunny” i „snowflake”, 24 px). Kolor z tekstu (currentColor).
const SUN = 'M11,5V1h2V5H11Zm6.65,2.75L16.28,6.38l2.8-2.88l1.4,1.43L17.65,7.75ZM19,13V11h4v2H19ZM11,23V19h2v4H11ZM6.35,7.7L3.5,4.93l1.43-1.4L7.75,6.35L6.35,7.7Zm12.7,12.8l-2.77-2.88l1.35-1.35l2.85,2.75L19.05,20.5ZM1,13V11H5v2H1Zm3.93,7.5l-1.4-1.43l2.8-2.8l0.73,0.68l0.72,0.7L4.93,20.5Zm2.82-4.25Q6,14.5 6,12T7.75,7.75T12,6t4.25,1.75T18,12t-1.75,4.25T12,18T7.75,16.25Zm7.08-1.43Q16,13.65 16,12T14.83,9.17T12,8T9.18,9.17T8,12t1.18,2.82T12,16t2.83-1.18ZM12,12Z'
const SNOW = 'M11,22V20.18L9.4,21.53L8.1,20L11,17.55v-3.8l-3.3,1.9L7.03,19.38L5.05,19.02l0.38-2.07l-1.6,0.93l-1-1.73l1.6-0.92L2.45,14.5l0.67-1.88L6.7,13.9L10,12L6.7,10.1L3.13,11.4L2.45,9.5L4.43,8.8L2.83,7.88l1-1.73l1.6,0.93L5.05,5L7.03,4.65L7.7,8.38l3.3,1.9V6.47L8.1,4.02L9.4,2.5L11,3.85V2h2V3.85L14.6,2.5l1.3,1.52L13,6.47v3.8l3.28-1.9l0.67-3.73L18.93,5L18.55,7.07l1.6-0.93l1,1.73L19.55,8.8l1.98,0.7l-0.68,1.9l-3.57-1.3L14,12l3.28,1.9l3.57-1.27l0.68,1.88l-1.98,0.72l1.6,0.92l-1,1.73l-1.6-0.93l0.38,2.07l-1.98,0.35l-0.67-3.72L13,13.75v3.8L15.9,20l-1.3,1.52L13,20.18V22H11Z'

function Svg({ size = 16, className = '', children }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden className={`flex-none ${className}`}>{children}</svg>
}

export const SummerIcon = (props) => <Svg {...props}><path d={SUN} /></Svg>
export const WinterIcon = (props) => <Svg {...props}><path d={SNOW} /></Svg>

/** Całoroczne: lewa połowa słońca, prawa połowa śnieżynki. */
export function AllSeasonIcon(props) {
  const id = useId()
  return (
    <Svg {...props}>
      <defs>
        <clipPath id={`${id}l`}><rect x="0" y="0" width="12" height="24" /></clipPath>
        <clipPath id={`${id}r`}><rect x="12" y="0" width="12" height="24" /></clipPath>
      </defs>
      <path d={SUN} clipPath={`url(#${id}l)`} />
      <path d={SNOW} clipPath={`url(#${id}r)`} />
    </Svg>
  )
}

export const SEASON_ICONS = { Letnie: SummerIcon, Zimowe: WinterIcon, Całoroczne: AllSeasonIcon }

/** Uproszczona opona w tym samym ujęciu co rysunek (bieżnik z lewej, felga z prawej): czytelna przy 16–28 px. */
function SimpleTire({ height, className }) {
  return (
    <svg viewBox="0 0 18 24" height={height} width={Math.round(height * 0.75)} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={`flex-none ${className}`}>
      <path d="M11 1.5H7A6 10.5 0 0 0 7 22.5H11" />
      <ellipse cx="11" cy="12" rx="6" ry="10.5" />
      <ellipse cx="11.5" cy="12" rx="3.2" ry="6" />
      <ellipse cx="11.5" cy="12" rx="0.9" ry="1.6" fill="currentColor" stroke="none" />
      <path d="M2.5 5h4M1.4 8.5h4M1 12h4M1.4 15.5h4M2.5 19h4" strokeWidth="1.2" />
    </svg>
  )
}

/**
 * Opona. Do 28 px uproszczona ikona, większa: rysunek techniczny od właściciela jako maska.
 * Obie w kolorze tekstu (currentColor), więc działają w jasnym i ciemnym motywie oraz na zaznaczonym przycisku.
 */
export function TireIcon({ height = 20, className = '' }) {
  if (height <= 28) return <SimpleTire height={height} className={className} />
  const mask = { maskImage: `url(${tireUrl})`, WebkitMaskImage: `url(${tireUrl})`, maskSize: 'contain', WebkitMaskSize: 'contain', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: 'center', WebkitMaskPosition: 'center' }
  return <span aria-hidden className={`inline-block flex-none bg-current ${className}`} style={{ height, width: Math.round(height * 0.74), ...mask }} />
}
