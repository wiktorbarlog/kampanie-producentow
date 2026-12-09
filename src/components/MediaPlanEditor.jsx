import { useRef, useState } from 'react'
import { DownloadIcon, PencilIcon, XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { CreatableCombobox } from '@/components/CreatableCombobox'
import { DatePicker } from '@/components/DatePicker'
import { Drawer } from '@/components/Drawer'
import { MediaPlanPrint } from '@/components/MediaPlanPrint'
import { PhasePill, StatusPill } from '@/components/Pills'
import { ProducerPicker } from '@/components/ProducerPicker'
import { ReservationDialog, undoToast } from '@/components/ReservationDialog'
import { SelectField } from '@/components/SelectField'
import { UsageMeter } from '@/components/UsageMeter'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, PromotionTag } from '@/components/ui-lofi'
import { ProducerChip } from '@/components/ProducerChip'
import { SEASON_ICONS } from '@/components/Icons'
import {
  ACTION_CATEGORIES, ACTION_FORMAT, ACTIONS, CAMPAIGN_STATUSES, EXTERNAL_TYPES, FORMATS, PACKAGE_NAMES, PACKAGES,
  PRIZE_TYPES, PROMOTION_TYPES, TOP3_SEASONS, formatLabel,
} from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { phaseOf, placementLabel, producerById } from '@/lib/data'
import { addDays, formatDate, formatMoney, formatShortDate, todayIso } from '@/lib/format'
import { downloadXlsx, mediaPlanDocument } from '@/lib/mediaPlanExport'
import { packageActions } from '@/lib/seed'
import { addModel, badgeRequiredBy, deleteCampaign, duplicateCampaign, removePlacement, saveCampaign, useStore } from '@/lib/store'
import { conditionsSentence } from '@/lib/text'
import { guard, useUnsavedChanges } from '@/lib/unsaved'

const FORMAT_OPTIONS = [{ value: '', label: '—' }, ...FORMATS.map((f) => ({ value: f.id, label: f.label }))]

function Section({ title, children }) {
  return (
    <section className="grid gap-[15px] border-t border-border-subtle py-7.5 first:border-t-0 first:pt-0">
      <h3 className="text-h3">{title}</h3>
      {children}
    </section>
  )
}

function Hint({ children }) {
  return <div className="rounded-xl bg-card p-5 text-sm text-muted-foreground">{children}</div>
}

function Chips({ options, value, onChange, label, icons = {} }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o)
        return (
          <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm ${on ? 'bg-foreground text-background' : 'bg-secondary text-foreground hover:bg-accent'}`}>
            {icons[o] && (() => { const Icon = icons[o]; return <Icon size={16} /> })()}
            {o}
          </button>
        )
      })}
    </div>
  )
}

/** Wpisanie nowego modelu w warunkach promocji: model trafia do producenta i od razu jest zaznaczony. */
function AddModel({ producerId, season, onAdded }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const add = () => {
    if (!producerId) return setError('Najpierw wybierz producenta.')
    const res = addModel(producerId, name, season)
    if (res.error) return setError(res.error)
    onAdded(res.model)
    setName('')
    setError('')
  }
  return (
    <div className="mt-1 grid gap-1">
      <div className="flex max-w-md gap-2">
        <Input aria-label="Nowy model" placeholder="Wpisz nazwę modelu, np. Ondrix Aero 2" value={name}
          onChange={(e) => { setName(e.target.value); setError('') }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <Button type="button" variant="outline" onClick={add}>+ Dodaj model</Button>
      </div>
      {error && <p role="alert" className="text-caption text-phase-warn-foreground">{error}</p>}
    </div>
  )
}

function FieldError({ id, children }) {
  return children ? <p id={id} role="alert" className="text-caption text-phase-warn-foreground">{children}</p> : null
}

const blank = (producerId, year) => ({
  producerId: producerId ?? '',
  coProducerIds: [],
  year,
  name: '',
  package: '',
  tireModel: '',
  status: 'Szkic',
  planDate: '',
  cost: null,
  costNote: '',
  // Bieżący rok: od dziś przez 2 miesiące (kampania od razu widoczna na stronie głównej). Inny rok: sezon zimowy.
  start: year === +todayIso().slice(0, 4) ? todayIso() : `${year}-10-01`,
  end: year === +todayIso().slice(0, 4) ? addDays(todayIso(), 60) : `${year}-11-30`,
  promotion: { type: 'none' },
  conditions: { minQty: 4, seasons: [], scope: 'all', modelIds: [] },
  actions: [],
  usage: [],
  notes: '',
})

/** Walidacja (kompendium §7, §10). Zwraca { pole: komunikat }. */
function validate(d) {
  const e = {}
  if (!d.producerId) e.producerId = 'Wybierz producenta.'
  if (!d.name.trim()) e.name = 'Podaj nazwę kampanii.'
  if (d.start && d.end && d.end < d.start) e.end = 'Koniec kampanii jest przed startem.'
  const t = d.promotion.type
  if (PRIZE_TYPES.includes(t) && !d.promotion.prize?.trim()) e.prize = 'Wpisz nagrodę.'
  if (t === 'discount' && d.promotion.discountKind !== 'code' && !(+d.promotion.discountValue >= 1 && +d.promotion.discountValue <= 100)) e.discountValue = 'Podaj wartość rabatu od 1 do 100%.'
  if (t === 'discount' && d.promotion.discountKind === 'code' && !/^[A-Z0-9-]{1,30}$/.test(d.promotion.discountCode ?? '')) e.discountCode = 'Wpisz kod rabatowy.'
  if (t === 'custom' && !d.promotion.customName?.trim()) e.customName = 'Nazwij kampanię niestandardową.'
  if (EXTERNAL_TYPES.includes(t) && d.promotion.registrationUrl && !d.promotion.registrationUrl.startsWith('https://')) e.registrationUrl = 'Link musi zaczynać się od https://'
  if (d.conditions.minSize && d.conditions.maxSize && +d.conditions.maxSize < +d.conditions.minSize) e.maxSize = 'Rozmiar „do” jest mniejszy niż „od”.'
  return e
}

/** Podsumowanie kampanii (pierwszy widok po otwarciu): najważniejsze informacje bez pól formularza. */
function Summary({ d, doc, reservations }) {
  const facts = [
    ['Termin', `${formatDate(d.start)} – ${formatDate(d.end)}`],
    ['Koszt', d.cost == null ? 'nieznany' : formatMoney(d.cost)],
    ['Pakiet', d.package || '—'],
    ['Data media planu', d.planDate ? formatDate(d.planDate) : '—'],
    ...(d.tireModel ? [['Zakres produktów', d.tireModel]] : []),
    ...(d.costNote ? [['Uwagi do kosztu', d.costNote]] : []),
  ]
  const [, ...details] = doc.sections
  return (
    <div className="grid gap-6">
      <section className="grid gap-4 rounded-xl bg-card p-5">
        <div className="flex flex-wrap items-center gap-2">
          <ProducerChip id={d.producerId} />
          {d.coProducerIds?.map((id) => <ProducerChip key={id} id={id} />)}
          <PromotionTag promotion={d.promotion} />
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k} className="grid gap-0.5">
              <dt className="text-label text-muted-foreground uppercase">{k}</dt>
              <dd className="text-sm font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="rounded-lg bg-background p-4 text-sm">
          <span className="mb-1 block text-label text-muted-foreground uppercase">Warunek dla klienta</span>
          {doc.sections[2].rows[0][1]}
        </p>
      </section>

      {details.map((s) => (
        <section key={s.title} className="grid gap-2">
          <h3 className="text-h3">{s.title}</h3>
          <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[12rem_minmax(0,1fr)]">
            {s.rows.filter(([k]) => k !== 'Warunek').map(([k, v]) => [
              <dt key={`${k}-k`} className="text-muted-foreground">{k}</dt>,
              <dd key={`${k}-v`} className="mb-1.5 break-words sm:mb-0">{v}</dd>,
            ])}
          </dl>
        </section>
      ))}

      <section className="grid gap-2">
        <h3 className="text-h3">Działania ({doc.actions.rows.length})</h3>
        {doc.actions.rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">Brak działań.</p>
        ) : (
          <ol className="grid gap-1.5 text-sm">
            {d.actions.map((a, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 rounded-lg bg-card px-[15px] py-2.5">
                <span className="font-medium">{a.action || '—'}</span>
                {a.category && <span className="text-muted-foreground">{a.category}</span>}
                {a.formatId && <span className="text-muted-foreground">· {FORMATS.find((f) => f.id === a.formatId)?.label}</span>}
                {a.info && <span className="w-full text-caption text-muted-foreground">{a.info}</span>}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="grid gap-2">
        <h3 className="text-h3">Formaty na stronie</h3>
        {reservations.length === 0 ? (
          <p className="text-sm text-muted-foreground">Brak rezerwacji.</p>
        ) : (
          <ul className="grid gap-1.5 text-sm">
            {reservations.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 rounded-lg bg-card px-[15px] py-2.5">
                <span className="mr-auto">{p.formatId === 'badge' ? 'Oznaczenie' : placementLabel(p)}{p.position == null && p.formatId !== 'badge' && <span className="text-muted-foreground"> · do rozmieszczenia</span>}</span>
                <span className="font-mono text-num text-muted-foreground">{formatShortDate(p.start)}–{formatShortDate(p.end)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {d.usage?.length > 0 && (
        <section className="grid gap-2">
          <h3 className="text-h3">Sell-out</h3>
          {d.usage.map((u) => <UsageMeter key={u.label} {...u} />)}
        </section>
      )}
    </div>
  )
}

/** Edytor media planu w panelu bocznym (kompendium §10). Otwiera się nad bieżącym widokiem. */
export function MediaPlanEditor({ campaign, defaultProducerId = '', year = +todayIso().slice(0, 4), onClose }) {
  const { canEdit, user } = useAuth()
  const { placements, models, campaigns } = useStore()
  const [d, setD] = useState(() => (campaign ? structuredClone(campaign) : blank(defaultProducerId, year)))
  const [errors, setErrors] = useState({})
  const [reservation, setReservation] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  // Istniejąca kampania otwiera się w podsumowaniu, nowa od razu w edycji (D-29).
  const [editing, setEditing] = useState(!campaign)
  const formRef = useRef(null)
  const current = campaign && campaigns.find((c) => c.id === campaign.id)
  const saved = !!current
  // Niezapisane zmiany w formularzu: pytanie przed zamknięciem panelu, zmianą zakładki albo roku (D-31).
  const [blankSnapshot] = useState(() => JSON.stringify(d))
  useUnsavedChanges(editing && JSON.stringify(d) !== (current ? JSON.stringify(current) : blankSnapshot))
  const reservations = saved ? placements.filter((p) => p.campaignId === campaign.id).sort((a, b) => (a.formatId === 'badge') - (b.formatId === 'badge')) : []
  const producer = producerById[d.producerId]
  const producerModels = models.filter((m) => m.producerId === d.producerId)

  const set = (patch) => setD((x) => ({ ...x, ...patch }))
  const setPromo = (patch) => setD((x) => ({ ...x, promotion: { ...x.promotion, ...patch } }))
  const setCond = (patch) => setD((x) => ({ ...x, conditions: { ...x.conditions, ...patch } }))
  const setAction = (i, patch) => setD((x) => ({ ...x, actions: x.actions.map((a, j) => (j === i ? { ...a, ...patch } : a)) }))

  const sentence = conditionsSentence({
    ...d.conditions,
    brands: [producer?.name ?? 'producenta', ...d.coProducerIds.map((id) => producerById[id]?.name).filter(Boolean)],
    models: d.conditions.scope === 'models' ? producerModels.filter((m) => d.conditions.modelIds?.includes(m.id)).map((m) => m.name) : [],
  })

  // Pobieranie: z bieżącego stanu formularza, także przed zapisem.
  const doc = mediaPlanDocument({ d, reservations, sentence, models: producerModels })
  const downloadExcel = () => downloadXlsx(doc).then(() => toast('Pobrano plik Excel'), () => toast('Nie udało się utworzyć pliku Excel'))
  const downloadPdf = () => {
    const title = document.title
    document.title = doc.fileName
    window.addEventListener('afterprint', () => { document.title = title }, { once: true })
    window.print()
  }

  const save = () => {
    const e = validate(d)
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      formRef.current?.querySelector(`#mp-${first}`)?.focus()
      return
    }
    const c = saveCampaign({ ...d, name: d.name.trim(), year: +d.start.slice(0, 4) || d.year }, user.name)
    toast('Zapisano media plan')
    if (!campaign) return onClose(c)
    setD(structuredClone(c))
    setEditing(false)
  }

  const duplicate = () => {
    const copy = duplicateCampaign(campaign.id, user.name)
    toast(`Skopiowano do ${copy.year} jako szkic`)
    onClose()
  }

  const removeReservation = (p) => {
    const res = removePlacement(p.id)
    if (res.error) return toast(res.error)
    undoToast('Usunięto rezerwację', res.removed)
  }

  const promo = d.promotion
  const t = promo.type
  const phase = current ? phaseOf(current) : ''
  const cancelEdit = () => {
    setD(structuredClone(current))
    setErrors({})
    setEditing(false)
  }
  const download = (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}><DownloadIcon />Pobierz</DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-48">
        <DropdownMenuItem onClick={downloadExcel}>Excel (.xlsx)</DropdownMenuItem>
        <DropdownMenuItem onClick={downloadPdf}>PDF</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <>
      <Drawer
        open
        title={
          <span className="flex flex-wrap items-center gap-2">
            {current ? current.name : 'Nowy media plan'}
            {current && <StatusPill status={current.status} />}
            {phase && <PhasePill phase={phase} />}
          </span>
        }
        onClose={() => guard(() => onClose())}
        footer={
          <>
            <span className="mr-auto basis-full text-caption text-muted-foreground sm:basis-auto">
              {current?.updatedAt ? `Ostatnia zmiana: ${formatDate(current.updatedAt.slice(0, 10))}, ${current.updatedBy}` : current ? 'Dane demonstracyjne' : 'Nowy media plan'}
            </span>
            {!editing ? (
              <>
                {download}
                {canEdit && <Button onClick={() => setEditing(true)}><PencilIcon />Edytuj</Button>}
              </>
            ) : (
              <>
                {saved && <Button variant="ghost" onClick={cancelEdit}>Anuluj</Button>}
                {download}
                {canEdit && saved && <Button variant="outline" onClick={duplicate}>Duplikuj do {d.year + 1}</Button>}
                {canEdit && saved && <Button variant="destructive" onClick={() => setConfirmDelete(true)}>Usuń</Button>}
                {canEdit && <Button onClick={save}>Zapisz</Button>}
              </>
            )}
          </>
        }
      >
        {!editing ? (
          <Summary d={d} doc={doc} reservations={reservations} />
        ) : (
        <form ref={formRef} noValidate onSubmit={(e) => { e.preventDefault(); save() }}>
          <fieldset disabled={!canEdit} className="contents">
            <Section title="Dane podstawowe">
              <div className="grid gap-[15px] sm:grid-cols-2">
                <Field label="Producent">
                  <ProducerPicker id="mp-producerId" value={d.producerId} year={d.year} invalid={!!errors.producerId} disabled={!canEdit} onChange={(id) => set({ producerId: id })} />
                  <FieldError>{errors.producerId}</FieldError>
                </Field>
                <Field label="Nazwa kampanii">
                  <Input id="mp-name" aria-invalid={!!errors.name || undefined} value={d.name} placeholder="np. Ondrix – zima" onChange={(e) => set({ name: e.target.value })} />
                  <FieldError>{errors.name}</FieldError>
                </Field>
                <Field label="Status"><SelectField value={d.status} options={CAMPAIGN_STATUSES} onChange={(v) => set({ status: v })} /></Field>
                <Field label="Pakiet">
                  <CreatableCombobox value={d.package} options={PACKAGE_NAMES} placeholder="np. Pakiet podstawowy" addLabel="Użyj" onChange={(v) => set({ package: v })} />
                </Field>
                <Field label="Start"><DatePicker id="mp-start" value={d.start} onChange={(v) => set({ start: v })} /></Field>
                <Field label="Koniec">
                  <DatePicker id="mp-end" value={d.end} onChange={(v) => set({ end: v })} />
                  <FieldError>{errors.end}</FieldError>
                </Field>
                <Field label="Koszt kampanii (USD)">
                  <Input type="number" step="1000" min="0" value={d.cost ?? ''} placeholder="nieznany" onChange={(e) => set({ cost: e.target.value === '' ? null : +e.target.value })} />
                </Field>
                <Field label="Data media planu"><DatePicker value={d.planDate} onChange={(v) => set({ planDate: v })} /></Field>
                <Field label="Zakres produktów"><Input value={d.tireModel} placeholder="np. opony zimowe 16–19″" onChange={(e) => set({ tireModel: e.target.value })} /></Field>
                <Field label="Uwagi do kosztu"><Input value={d.costNote} placeholder="np. w ramach poprzednich ustaleń" onChange={(e) => set({ costNote: e.target.value })} /></Field>
              </div>
            </Section>

            <Section title="Typ kampanii">
              <div className="grid gap-[15px] sm:grid-cols-2">
                <Field label="Typ">
                  <SelectField value={t} options={Object.entries(PROMOTION_TYPES).map(([id, x]) => ({ value: id, label: x.label }))} onChange={(v) => set({ promotion: { ...promo, type: v } })} />
                </Field>
                <div className="self-end pb-2"><PromotionTag promotion={promo} /></div>
                {PRIZE_TYPES.includes(t) && (
                  <Field label={t === 'gift' ? 'Opis gadżetu' : 'Nagroda'}>
                    <Input id="mp-prize" maxLength={200} aria-invalid={!!errors.prize || undefined} value={promo.prize ?? ''} placeholder="np. 20 × 500 USD" onChange={(e) => setPromo({ prize: e.target.value })} />
                    <FieldError>{errors.prize}</FieldError>
                  </Field>
                )}
                {EXTERNAL_TYPES.includes(t) && (
                  <Field label="Link rejestracji">
                    <Input id="mp-registrationUrl" type="url" value={promo.registrationUrl ?? ''} placeholder="https://" onChange={(e) => setPromo({ registrationUrl: e.target.value })} />
                    <FieldError>{errors.registrationUrl}</FieldError>
                  </Field>
                )}
                {t === 'discount' && (
                  <>
                    <Field label="Rodzaj rabatu">
                      <SelectField value={promo.discountKind ?? 'percent'} options={[{ value: 'percent', label: 'Procent (automatycznie)' }, { value: 'code', label: 'Kod rabatowy' }]} onChange={(v) => setPromo({ discountKind: v })} />
                    </Field>
                    {promo.discountKind === 'code' ? (
                      <Field label="Kod rabatowy">
                        <Input id="mp-discountCode" maxLength={30} value={promo.discountCode ?? ''} placeholder="np. ONDRIX10" onChange={(e) => setPromo({ discountCode: e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '') })} />
                        <FieldError>{errors.discountCode}</FieldError>
                      </Field>
                    ) : (
                      <Field label="Wartość rabatu (%)">
                        <Input id="mp-discountValue" type="number" min="1" max="100" value={promo.discountValue ?? ''} onChange={(e) => setPromo({ discountValue: e.target.value })} />
                        <FieldError>{errors.discountValue}</FieldError>
                      </Field>
                    )}
                  </>
                )}
                {t === 'custom' && (
                  <>
                    <Field label="Nazwa">
                      <Input id="mp-customName" value={promo.customName ?? ''} onChange={(e) => setPromo({ customName: e.target.value })} />
                      <FieldError>{errors.customName}</FieldError>
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Opis: kto organizuje, kto przekazuje nagrodę, co dostaje klient">
                        <Textarea value={promo.description ?? ''} onChange={(e) => setPromo({ description: e.target.value })} />
                      </Field>
                    </div>
                  </>
                )}
              </div>
            </Section>

            <Section title="Warunki promocji">
              <div className="grid gap-[15px] sm:grid-cols-2">
                <Field label="Marki"><p className="py-2 text-sm">{producer?.name ?? 'Wybierz producenta'}</p></Field>
                <Field label="Zakres">
                  <SelectField value={d.conditions.scope ?? 'all'} options={[{ value: 'all', label: 'Wszystkie produkty marki' }, { value: 'models', label: 'Wybrane modele' }]} onChange={(v) => setCond({ scope: v })} />
                </Field>
                {d.conditions.scope === 'models' && (
                  <div className="sm:col-span-2">
                    <Field label="Modele">
                      {producerModels.length > 0 && (
                        <Chips label="Modele" options={producerModels.map((m) => m.name)} value={producerModels.filter((m) => d.conditions.modelIds?.includes(m.id)).map((m) => m.name)} onChange={(names) => setCond({ modelIds: producerModels.filter((m) => names.includes(m.name)).map((m) => m.id) })} />
                      )}
                      {canEdit && <AddModel producerId={d.producerId} season={d.conditions.seasons?.length === 1 ? d.conditions.seasons[0] : 'Zimowe'} onAdded={(m) => setCond({ modelIds: [...new Set([...(d.conditions.modelIds ?? []), m.id])] })} />}
                    </Field>
                  </div>
                )}
                <Field label="Sezony (puste = bez ograniczenia)">
                  <Chips label="Sezony" icons={SEASON_ICONS} options={TOP3_SEASONS} value={d.conditions.seasons ?? []} onChange={(v) => setCond({ seasons: v })} />
                </Field>
                <Field label="Minimalna liczba sztuk">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 4].map((n) => (
                      <button key={n} type="button" aria-pressed={+d.conditions.minQty === n} onClick={() => setCond({ minQty: n })}
                        className={`h-8 min-w-10 rounded-full px-3 text-sm ${+d.conditions.minQty === n ? 'bg-foreground text-background' : 'bg-secondary hover:bg-accent'}`}>
                        {n}
                      </button>
                    ))}
                    <Input type="number" min="1" aria-label="Inna liczba sztuk" className="h-8 w-20" value={d.conditions.minQty ?? 1} onChange={(e) => setCond({ minQty: Math.max(1, +e.target.value || 1) })} />
                  </div>
                </Field>
                <Field label="Rozmiar od (cale)">
                  <Input type="number" min="10" max="24" value={d.conditions.minSize ?? ''} onChange={(e) => setCond({ minSize: e.target.value })} />
                </Field>
                <Field label="Rozmiar do (cale)">
                  <Input id="mp-maxSize" type="number" min="10" max="24" aria-invalid={!!errors.maxSize || undefined} value={d.conditions.maxSize ?? ''} onChange={(e) => setCond({ maxSize: e.target.value })} />
                  <FieldError>{errors.maxSize}</FieldError>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Inne warunki"><Input value={d.conditions.other ?? ''} placeholder="np. Nie łączy się z innymi promocjami" onChange={(e) => setCond({ other: e.target.value })} /></Field>
                </div>
              </div>
              <p className="rounded-xl bg-card p-5 text-sm" aria-live="polite">
                <span className="mb-1 block text-label text-muted-foreground uppercase">Podgląd</span>
                {sentence}
              </p>
            </Section>

            <Section title={`Działania (${d.actions.length})`}>
              <p className="text-caption text-muted-foreground">Puste daty działania = daty całej kampanii. Format Branding, TOP 3 lub Oznaczenie tworzy rezerwację do rozmieszczenia przy zapisie.</p>
              {d.actions.length > 0 && (
                // Każde działanie to karta w dwóch rzędach: tabela z 7 kolumnami ściskała nazwy do kilku znaków.
                <ol className="grid gap-2.5">
                  {d.actions.map((a, i) => (
                    <li key={i} className="grid grid-cols-2 gap-x-2.5 gap-y-3 rounded-xl bg-card p-[15px] sm:grid-cols-12 **:data-[slot=input]:bg-field-on-card **:data-[slot=input-group]:bg-field-on-card **:data-[slot=select-trigger]:bg-field-on-card">
                      {/* Telefon: numer i ✕ w nagłówku karty zamiast osobnego wiersza. */}
                      <div className="col-span-2 -mt-1 flex items-center justify-between sm:hidden">
                        <span className="text-label text-muted-foreground uppercase">Działanie {i + 1}</span>
                        <Button variant="ghost" size="icon-sm" aria-label={`Usuń działanie ${a.action || i + 1}`} onClick={() => set({ actions: d.actions.filter((_, j) => j !== i) })}><XIcon /></Button>
                      </div>
                      <div className="col-span-2 sm:col-span-4">
                        <Field label={<><span className="hidden sm:inline">{i + 1}. </span>Kategoria</>}>
                          <CreatableCombobox value={a.category} options={ACTION_CATEGORIES} addLabel="Użyj" aria-label={`Kategoria działania ${i + 1}`} onChange={(v) => setAction(i, { category: v })} />
                        </Field>
                      </div>
                      <div className="col-span-2 sm:col-span-7">
                        <Field label="Działanie">
                          <CreatableCombobox value={a.action} options={ACTIONS} addLabel="Użyj" aria-label={`Działanie ${i + 1}`} onChange={(v) => setAction(i, { action: v, ...(ACTION_FORMAT[v] && !a.formatId ? { formatId: ACTION_FORMAT[v] } : {}) })} />
                        </Field>
                      </div>
                      <div className="hidden items-end justify-end sm:col-span-1 sm:flex">
                        <Button variant="ghost" size="icon" aria-label={`Usuń działanie ${a.action || i + 1}`} onClick={() => set({ actions: d.actions.filter((_, j) => j !== i) })}><XIcon /></Button>
                      </div>
                      <div className="col-span-2 sm:col-span-3">
                        <Field label="Format"><SelectField aria-label={`Format działania ${i + 1}`} placeholder="—" value={a.formatId ?? ''} options={FORMAT_OPTIONS} onChange={(v) => setAction(i, { formatId: v })} /></Field>
                      </div>
                      <div className="sm:col-span-2">
                        <Field label="Od"><Input type="date" value={a.start ?? ''} onChange={(e) => setAction(i, { start: e.target.value })} /></Field>
                      </div>
                      <div className="sm:col-span-2">
                        <Field label="Do"><Input type="date" value={a.end ?? ''} onChange={(e) => setAction(i, { end: e.target.value })} /></Field>
                      </div>
                      <div className="col-span-2 sm:col-span-5">
                        <Field label="Informacje"><Input value={a.info ?? ''} placeholder="np. 2x w czasie trwania kampanii" onChange={(e) => setAction(i, { info: e.target.value })} /></Field>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {canEdit && (
                <div className="flex flex-wrap gap-2">
                  <SelectField
                    className="w-56"
                    placeholder="+ wstaw pakiet…"
                    value=""
                    options={Object.keys(PACKAGES)}
                    onChange={(name) => name && set({ actions: [...d.actions, ...packageActions(name)], package: d.package || name })}
                  />
                  <Button variant="outline" onClick={() => set({ actions: [...d.actions, { category: '', action: '', formatId: '', start: '', end: '', info: '' }] })}>+ działanie</Button>
                </div>
              )}
            </Section>

            <Section title="Formaty na stronie">
              {!saved ? (
                <Hint>Zapisz media plan, żeby rezerwować formaty na stronie.</Hint>
              ) : reservations.length === 0 ? (
                <Hint>Brak rezerwacji. Zarezerwuj Branding, TOP 3 albo oznaczenie.</Hint>
              ) : (
                <ul className="grid gap-2 text-sm">
                  {reservations.map((p) => {
                    const req = p.formatId === 'badge' ? badgeRequiredBy(p) : null
                    return (
                      <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-card px-[15px] py-2.5">
                        <button type="button" className="mr-auto text-left underline-offset-2 hover:underline" onClick={() => setReservation({ initial: p })}>
                          {p.formatId === 'badge' ? `Oznaczenie${req ? ` (wymagane przez ${formatLabel(req)})` : ''}` : placementLabel(p)}
                          {p.position == null && p.formatId !== 'badge' && <span className="text-muted-foreground"> · do rozmieszczenia</span>}
                        </button>
                        <span className="font-mono text-num text-muted-foreground">{formatShortDate(p.start)}–{formatShortDate(p.end)}</span>
                        {canEdit && <Button variant="ghost" size="icon-sm" aria-label={`Usuń rezerwację: ${placementLabel(p)}`} onClick={() => removeReservation(p)}><XIcon /></Button>}
                      </li>
                    )
                  })}
                </ul>
              )}
              {canEdit && saved && (
                <Button variant="outline" className="justify-self-start" onClick={() => setReservation({ initial: { campaignId: campaign.id, formatId: 'branding' } })}>+ Zarezerwuj format</Button>
              )}
            </Section>

            <Section title="Sell-out">
              {d.usage?.length ? d.usage.map((u) => <UsageMeter key={u.label} {...u} />) : <Hint>Brak danych o wykorzystaniu. Dodaj pozycję, gdy przyjdzie raport z kodów lub sell-outu.</Hint>}
            </Section>
          </fieldset>
        </form>
        )}
      </Drawer>
      <MediaPlanPrint doc={doc} />
      {reservation && <ReservationDialog initial={reservation.initial} lock={{ campaign: true }} onClose={() => setReservation(null)} />}
      {confirmDelete && (
        <ConfirmDialog
          title="Usunąć media plan?"
          confirmLabel="Usuń"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deleteCampaign(campaign.id)
            toast('Usunięto media plan')
            setConfirmDelete(false)
            onClose()
          }}
        >
          Usunąć „{campaign.name}” na stałe? Tego nie da się cofnąć.
        </ConfirmDialog>
      )}
    </>
  )
}
