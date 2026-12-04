import { useState } from 'react'
import { Drawer } from '@/components/Drawer'
import { Box, Button, Field, PageTitle, PromotionTag, StatusTag, inputClass } from '@/components/ui-lofi'
import { CAMPAIGN_STATUSES, PROMOTION_TYPES } from '@/config/variant'
import { campaigns, placements, producers } from '@/data/mock'
import { useAuth } from '@/lib/auth'
import { placementLabel, producerById } from '@/lib/data'
import { formatDate, formatMoney, formatShortDate } from '@/lib/format'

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

function MediaPlanEditor({ campaign, onClose }) {
  const { canEdit } = useAuth()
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
            <select className={inputClass} defaultValue={campaign?.producerId ?? ''}>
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

export function MediaPlansView({ openId }) {
  const { canEdit } = useAuth()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(() => campaigns.find((c) => c.id === openId) ?? null)
  const close = () => {
    setEditing(null)
    if (openId) window.history.replaceState(null, '', '#media-plany')
  }
  const q = query.trim().toLowerCase()
  const visible = campaigns.filter((c) => !q || c.name.toLowerCase().includes(q) || producerById[c.producerId].name.toLowerCase().includes(q))
  const groups = Object.entries(Object.groupBy(visible, (c) => c.producerId)).sort(([a], [b]) => producerById[a].name.localeCompare(producerById[b].name, 'pl'))

  return (
    <>
      <PageTitle title="Media plany">
        {canEdit && <Button onClick={() => setEditing('new')}>Nowy media plan</Button>}
      </PageTitle>
      <div className="mb-6 max-w-sm">
        <input type="search" aria-label="Szukaj kampanii lub producenta" placeholder="Szukaj kampanii lub producenta" className={inputClass} value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="grid gap-4">
        {groups.map(([producerId, list]) => (
          <Box key={producerId} title={producerById[producerId].name} aside={<span className="text-sm tabular-nums text-neutral-600">Łączny koszt: {formatMoney(list.reduce((s, c) => s + (c.status === 'Odrzucony' ? 0 : c.cost ?? 0), 0))}</span>}>
            <ul className="grid gap-2">
              {list.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setEditing(c)} className="grid w-full gap-2 rounded-md border border-neutral-200 p-3 text-left text-sm hover:bg-neutral-50 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_auto_auto_minmax(0,1fr)] md:items-center">
                    <span className="font-medium">{c.name}</span>
                    <span className="tabular-nums text-neutral-600">{formatDate(c.start)} – {formatDate(c.end)}</span>
                    <StatusTag status={c.status} />
                    <PromotionTag promotion={c.promotion} />
                    <span className="tabular-nums md:text-right">{formatMoney(c.cost)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Box>
        ))}
        {groups.length === 0 && <p className="text-sm text-neutral-600">Brak media planów dla „{query}”.</p>}
      </div>
      {editing && <MediaPlanEditor campaign={editing === 'new' ? null : editing} onClose={close} />}
    </>
  )
}
