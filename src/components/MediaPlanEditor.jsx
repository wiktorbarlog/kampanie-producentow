import { Drawer } from '@/components/Drawer'
import { Button, Field, PromotionTag, inputClass } from '@/components/ui-lofi'
import { CAMPAIGN_STATUSES, PROMOTION_TYPES } from '@/config/variant'
import { producers } from '@/data/mock'
import { useAuth } from '@/lib/auth'
import { placementLabel } from '@/lib/data'
import { formatShortDate } from '@/lib/format'
import { useStore } from '@/lib/store'

function Section({ title, children }) {
  return (
    <section className="grid gap-3 border-t border-neutral-200 py-5 first:border-t-0 first:pt-0">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </section>
  )
}

function Placeholder({ children }) {
  return <div className="rounded-md border border-dashed border-neutral-400 bg-neutral-50 p-4 text-sm text-neutral-600">{children}</div>
}

/** Edytor media planu w panelu bocznym. Otwiera się nad bieżącym widokiem, więc po zamknięciu zostajemy w tym samym miejscu. */
export function MediaPlanEditor({ campaign, defaultProducerId = '', onClose }) {
  const { canEdit } = useAuth()
  const placements = useStore((s) => s.placements)
  const reservations = campaign ? placements.filter((p) => p.campaignId === campaign.id) : []
  return (
    <Drawer
      open
      title={campaign ? campaign.name : 'Nowy media plan'}
      onClose={onClose}
      footer={
        canEdit && <>
          <span className="mr-auto basis-full text-xs text-neutral-500 sm:basis-auto">{campaign ? 'Dane demonstracyjne' : 'Nowy media plan'}</span>
          {campaign && <Button variant="outline">Duplikuj do 2027</Button>}
          {campaign && <Button variant="outline">Usuń</Button>}
          <Button onClick={onClose}>Zapisz</Button>
        </>
      }
    >
      <fieldset disabled={!canEdit} className="contents">
      <Section title="Dane podstawowe">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Producent">
            <select className={inputClass} defaultValue={campaign?.producerId ?? defaultProducerId}>
              <option value="">Wybierz producenta…</option>
              {producers.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Nazwa kampanii"><input className={inputClass} defaultValue={campaign?.name ?? ''} /></Field>
          <Field label="Status">
            <select className={inputClass} defaultValue={campaign?.status ?? 'Szkic'}>
              {CAMPAIGN_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Pakiet"><input className={inputClass} defaultValue={campaign?.package ?? ''} /></Field>
          <Field label="Start"><input type="date" className={inputClass} defaultValue={campaign?.start ?? ''} /></Field>
          <Field label="Koniec"><input type="date" className={inputClass} defaultValue={campaign?.end ?? ''} /></Field>
          <Field label="Koszt kampanii (USD)"><input inputMode="numeric" className={inputClass} defaultValue={campaign?.cost ?? ''} /></Field>
          <Field label="Data media planu"><input type="date" className={inputClass} /></Field>
        </div>
      </Section>

      <Section title="Typ kampanii">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Typ">
            <select className={inputClass} defaultValue={campaign?.promotion?.type ?? 'none'}>
              {Object.entries(PROMOTION_TYPES).map(([id, t]) => <option key={id} value={id}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="Nagroda"><input className={inputClass} defaultValue={campaign?.promotion?.prize ?? ''} placeholder="np. 50 × 1 000 USD" /></Field>
        </div>
        {campaign && <PromotionTag promotion={campaign.promotion} />}
      </Section>

      <Section title="Warunki promocji">
        <Placeholder>
          Marki, zakres produktów, sezony, minimalna liczba sztuk (1 / 2 / 4), rozmiar od–do, inne warunki.
          <span className="mt-2 block font-medium text-neutral-800">Podgląd: „Kup komplet (4 szt.) produktów zimowych lub całorocznych marki XYZ w rozmiarze 17″ i większym.”</span>
        </Placeholder>
      </Section>

      <Section title="Działania">
        <Placeholder>Tabela działań: kategoria, działanie, od, do, informacje, format. Przyciski „+ wstaw pakiet…” i „+ działanie”.</Placeholder>
      </Section>

      <Section title="Formaty na stronie">
        {reservations.length === 0 ? (
          <Placeholder>Brak rezerwacji. „+ Zarezerwuj format”.</Placeholder>
        ) : (
          <ul className="grid gap-2 text-sm">
            {reservations.map((p) => (
              <li key={p.id} className="flex flex-wrap gap-x-3 rounded-md border border-neutral-300 px-3 py-2">
                <span className="mr-auto">{p.formatId === 'badge' ? 'Oznaczenie (wymagane przez stronę główną)' : placementLabel(p)}{p.position == null && p.formatId !== 'badge' ? ' · do rozmieszczenia' : ''}</span>
                <span className="tabular-nums text-neutral-600">{formatShortDate(p.start)}–{formatShortDate(p.end)}</span>
              </li>
            ))}
          </ul>
        )}
        {canEdit && <Button variant="outline" className="justify-self-start">+ Zarezerwuj format</Button>}
      </Section>

      <Section title="Sell-out">
        <Placeholder>Brak danych o wykorzystaniu. Dodaj pozycję, gdy przyjdzie raport z kodów lub sell-outu.</Placeholder>
      </Section>
      </fieldset>
    </Drawer>
  )
}
