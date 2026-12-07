import { Drawer } from '@/components/Drawer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SelectField } from '@/components/SelectField'
import { DatePicker } from '@/components/DatePicker'
import { UsageMeter } from '@/components/UsageMeter'
import { Field, PromotionTag } from '@/components/ui-lofi'
import { CAMPAIGN_STATUSES, PROMOTION_TYPES } from '@/config/variant'
import { producers } from '@/data/mock'
import { useAuth } from '@/lib/auth'
import { placementLabel } from '@/lib/data'
import { formatShortDate } from '@/lib/format'
import { useStore } from '@/lib/store'

function Section({ title, children }) {
  return (
    <section className="grid gap-[15px] border-t border-border-subtle py-7.5 first:border-t-0 first:pt-0">
      <h3 className="text-h3">{title}</h3>
      {children}
    </section>
  )
}

function Placeholder({ children }) {
  return <div className="rounded-xl bg-card p-5 text-sm text-muted-foreground">{children}</div>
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
          <span className="mr-auto basis-full text-caption text-muted-foreground sm:basis-auto">{campaign ? 'Dane demonstracyjne' : 'Nowy media plan'}</span>
          {campaign && <Button variant="outline">Duplikuj do 2027</Button>}
          {campaign && <Button variant="destructive">Usuń</Button>}
          <Button onClick={onClose}>Zapisz</Button>
        </>
      }
    >
      <fieldset disabled={!canEdit} className="contents">
      <Section title="Dane podstawowe">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Producent">
            <SelectField placeholder="Wybierz producenta…" defaultValue={campaign?.producerId ?? defaultProducerId} options={producers.map((p) => ({ value: p.id, label: p.name }))} />
          </Field>
          <Field label="Nazwa kampanii"><Input  defaultValue={campaign?.name ?? ''} /></Field>
          <Field label="Status">
            <SelectField defaultValue={campaign?.status ?? 'Szkic'} options={CAMPAIGN_STATUSES} />
          </Field>
          <Field label="Pakiet"><Input  defaultValue={campaign?.package ?? ''} /></Field>
          <Field label="Start"><DatePicker defaultValue={campaign?.start ?? ''} /></Field>
          <Field label="Koniec"><DatePicker defaultValue={campaign?.end ?? ''} /></Field>
          <Field label="Koszt kampanii (USD)"><Input inputMode="numeric"  defaultValue={campaign?.cost ?? ''} /></Field>
          <Field label="Data media planu"><DatePicker /></Field>
        </div>
      </Section>

      <Section title="Typ kampanii">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Typ">
            <SelectField defaultValue={campaign?.promotion?.type ?? 'none'} options={Object.entries(PROMOTION_TYPES).map(([id, t]) => ({ value: id, label: t.label }))} />
          </Field>
          <Field label="Nagroda"><Input  defaultValue={campaign?.promotion?.prize ?? ''} placeholder="np. 50 × 1 000 USD" /></Field>
        </div>
        {campaign && <PromotionTag promotion={campaign.promotion} />}
      </Section>

      <Section title="Warunki promocji">
        <Placeholder>
          Marki, zakres produktów, sezony, minimalna liczba sztuk (1 / 2 / 4), rozmiar od–do, inne warunki.
          <span className="mt-2 block font-medium text-foreground">Podgląd: „Kup komplet (4 szt.) produktów zimowych lub całorocznych marki XYZ w rozmiarze 17″ i większym.”</span>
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
              <li key={p.id} className="flex flex-wrap gap-x-3 rounded-md border border-border px-3 py-2">
                <span className="mr-auto">{p.formatId === 'badge' ? 'Oznaczenie (wymagane przez stronę główną)' : placementLabel(p)}{p.position == null && p.formatId !== 'badge' ? ' · do rozmieszczenia' : ''}</span>
                <span className="tabular-nums text-muted-foreground">{formatShortDate(p.start)}–{formatShortDate(p.end)}</span>
              </li>
            ))}
          </ul>
        )}
        {canEdit && <Button variant="outline" className="justify-self-start">+ Zarezerwuj format</Button>}
      </Section>

      <Section title="Sell-out">
        {campaign?.usage?.length ? (
          campaign.usage.map((u) => <UsageMeter key={u.label} {...u} />)
        ) : (
          <Placeholder>Brak danych o wykorzystaniu. Dodaj pozycję, gdy przyjdzie raport z kodów lub sell-outu.</Placeholder>
        )}
      </Section>
      </fieldset>
    </Drawer>
  )
}
