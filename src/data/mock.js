// Dane mock makiety lo-fi (etap 1). Wszyscy producenci, modele i kwoty są fikcyjne, kwoty w USD.
// color: numer koloru z design systemu (--producer-N). Po podmianie na prawdziwych producentów: kolory marek.
// Daty są zapisane względem ANCHOR. Przy pierwszym uruchomieniu seed przesuwa je tak, żeby ANCHOR = dziś
// (kompendium §13: „dziś” nigdy nie jest puste). Scenariusze: Branding 7/8, Nowe 8/8, TOP 3 Premium · Zimowe 3/3.
export const ANCHOR = '2026-12-07'

export const producers = [
  { id: 'kortexa', name: 'Kortexa', segment: 'Premium', color: 1 },
  { id: 'quorvex', name: 'Quorvex', segment: 'Premium', color: 2 },
  { id: 'zentriq', name: 'Zentriq', segment: 'Premium', color: 3 },
  { id: 'hexalon', name: 'Hexalon', segment: 'Premium', color: 4 },
  { id: 'synthavia', name: 'Synthavia', segment: 'Premium', color: 5 },
  { id: 'orbiqa', name: 'Orbiqa', segment: 'Premium', color: 6 },
  { id: 'trivolt', name: 'Trivolt', segment: 'Medium', color: 7 },
  { id: 'lumivo', name: 'Lumivo', segment: 'Medium', parent: 'zentriq', color: 8 },
  { id: 'draxium', name: 'Draxium', segment: 'Medium', color: 9 },
  { id: 'fluxora', name: 'Fluxora', segment: 'Medium', color: 10 },
  { id: 'strativo', name: 'Strativo', segment: 'Medium', color: 1 },
  { id: 'novaryn', name: 'Novaryn', segment: 'Medium', color: 4 },
  { id: 'mavrion', name: 'Mavrion', segment: 'Budżet', color: 11 },
  { id: 'kyvera', name: 'Kyvera', segment: 'Budżet', color: 12 },
  { id: 'plexio', name: 'Plexio', segment: 'Budżet', color: 13 },
  { id: 'vantrel', name: 'Vantrel', segment: 'Budżet', color: 14 },
  { id: 'brivant', name: 'Brivant', segment: 'Budżet', color: 7 },
  { id: 'gridwell', name: 'Gridwell', segment: 'Budżet', color: 10 },
]

export const models = [
  { id: 'nebula-core', producerId: 'synthavia', name: 'Nebula Core', season: 'Zimowe' },
  { id: 'nebula-orbit', producerId: 'synthavia', name: 'Nebula Orbit', season: 'Całoroczne' },
  { id: 'nebula-deep', producerId: 'synthavia', name: 'Nebula Deep', season: 'Zimowe' },
  { id: 'photon-one', producerId: 'synthavia', name: 'Photon One', season: 'Letnie' },
  { id: 'pulsar-max', producerId: 'synthavia', name: 'Pulsar Max', season: 'Zimowe' },
  { id: 'helios-link', producerId: 'hexalon', name: 'Helios Link', season: 'Zimowe' },
  { id: 'quasar-pro', producerId: 'hexalon', name: 'Quasar Pro', season: 'Całoroczne' },
  { id: 'vertex-s', producerId: 'kortexa', name: 'Vertex S', season: 'Zimowe' },
  { id: 'altara-2', producerId: 'orbiqa', name: 'Altara 2', season: 'Całoroczne' },
  { id: 'flux-one', producerId: 'fluxora', name: 'Flux One', season: 'Zimowe' },
  { id: 'drax-core', producerId: 'draxium', name: 'Drax Core', season: 'Zimowe' },
  { id: 'kyra-lite', producerId: 'kyvera', name: 'Kyra Lite', season: 'Zimowe' },
  { id: 'lumen-3', producerId: 'lumivo', name: 'Lumen 3', season: 'Całoroczne' },
  { id: 'q-line-winter', producerId: 'quorvex', name: 'Q-Line Winter', season: 'Zimowe' },
  { id: 'arc-z', producerId: 'zentriq', name: 'Arc Z', season: 'Zimowe' },
  { id: 'volt-t3', producerId: 'trivolt', name: 'Volt T3', season: 'Całoroczne' },
  { id: 'mavro-snow', producerId: 'mavrion', name: 'Mavro Snow', season: 'Zimowe' },
  { id: 'plex-grip', producerId: 'plexio', name: 'Plex Grip', season: 'Zimowe' },
]

export const campaigns = [
  { id: 'c-synthavia', producerId: 'synthavia', name: 'Synthavia – kampania zimowa', status: 'W realizacji', cost: 38000, start: '2026-10-21', end: '2026-12-31', package: 'Pakiet indywidualny', planDate: '2026-10-02', promotion: { type: 'gift', prize: 'Gadżet od producenta' }, conditions: { minQty: 4, seasons: ['Zimowe'], minSize: 16 } },
  { id: 'c-hexalon', producerId: 'hexalon', name: 'Hexalon – zima', status: 'W realizacji', cost: 31000, start: '2026-11-01', end: '2026-12-20', package: 'Pakiet podstawowy', planDate: '2026-10-15', promotion: { type: 'contest', prize: '20 × 150 USD na paliwo' }, conditions: { minQty: 2, seasons: ['Zimowe', 'Całoroczne'] } },
  { id: 'c-kortexa', producerId: 'kortexa', name: 'Kortexa – zima', status: 'W realizacji', cost: 54000, start: '2026-10-15', end: '2027-01-15', package: 'Pakiet indywidualny', planDate: '2026-09-28', promotion: { type: 'cashback_internal', prize: 'Voucher 100 USD' }, conditions: { minQty: 4, seasons: ['Zimowe', 'Całoroczne'], minSize: 17 } },
  { id: 'c-zentriq', producerId: 'zentriq', name: 'Zentriq – zima', status: 'Zaakceptowany', cost: 54000, start: '2026-11-15', end: '2027-01-10', package: 'Pakiet indywidualny', promotion: { type: 'contest', prize: '30 × karta paliwowa 250 USD' } },
  { id: 'c-fluxora', producerId: 'fluxora', name: 'Fluxora – zima', status: 'W realizacji', cost: 29500, start: '2026-11-01', end: '2026-12-15', package: 'Pakiet indywidualny', promotion: { type: 'contest', prize: '15 × voucher 250 USD na wyjazd' } },
  { id: 'c-orbiqa', producerId: 'orbiqa', name: 'Orbiqa – zima', status: 'Do akceptacji', cost: 28000, start: '2026-11-20', end: '2027-01-31', package: 'Pakiet podstawowy', promotion: { type: 'cashback_external', prize: 'Zwrot 200 USD od producenta' } },
  { id: 'c-draxium', producerId: 'draxium', name: 'Draxium – zima', status: 'W realizacji', cost: 27000, start: '2026-10-01', end: '2026-12-31', package: 'Pakiet indywidualny', promotion: { type: 'cashback_external', prize: 'Zwrot od producenta' } },
  { id: 'c-trivolt', producerId: 'trivolt', name: 'Trivolt – zima', status: 'Szkic', cost: 33000, start: '2026-12-01', end: '2027-01-15', package: 'Pakiet indywidualny', promotion: { type: 'discount', discountKind: 'code', discountCode: 'TRIVOLT10' }, usage: [{ label: 'Kod TRIVOLT10', used: 4200, pool: 5000 }] },
  { id: 'c-kyvera', producerId: 'kyvera', coProducerIds: ['plexio'], name: 'Kyvera i Plexio – zima', status: 'Zaakceptowany', cost: 13200, start: '2026-11-01', end: '2026-12-31', package: 'Pakiet podstawowy', promotion: { type: 'none' } },
  { id: 'c-lumivo', producerId: 'lumivo', name: 'Lumivo – jesień', status: 'Zakończony', cost: 29000, start: '2026-10-15', end: '2026-11-30', package: 'Pakiet indywidualny', promotion: { type: 'contest', prize: '30 × karta paliwowa 150 USD' } },
  { id: 'c-quorvex', producerId: 'quorvex', name: 'Quorvex – zima', status: 'Zaakceptowany', cost: 59000, start: '2026-12-01', end: '2027-01-31', package: 'VIP', promotion: { type: 'gift', prize: 'Zestaw gadżetów' } },
  { id: 'c-vantrel', producerId: 'vantrel', name: 'Vantrel – grudzień', status: 'Do akceptacji', cost: 3000, start: '2026-12-05', end: '2026-12-31', package: 'Pakiet podstawowy', promotion: { type: 'contest', prize: '5 × karta paliwowa 60 USD' } },
  { id: 'c-mavrion', producerId: 'mavrion', name: 'Mavrion – zima', status: 'W realizacji', cost: 12000, start: '2026-11-01', end: '2026-12-31', package: 'Pakiet podstawowy', promotion: { type: 'discount', discountKind: 'percent', discountValue: 10 }, usage: [{ label: 'Rabat 10%', used: 6300, pool: 6000 }] },
]

const homepagePlacements = [
  // Branding: 7/8 zajęte w dniu startu (ANCHOR), pozycja 8 wolna (flow §13 krok 5). Orbiqa przejmuje P2 po Hexalon od 21.12.
  { id: 'p1', campaignId: 'c-kortexa', producerId: 'kortexa', formatId: 'branding', position: 1, start: '2026-10-15', end: '2027-01-15' },
  { id: 'p2', campaignId: 'c-lumivo', producerId: 'lumivo', formatId: 'branding', position: 2, start: '2026-10-15', end: '2026-10-31' },
  { id: 'p3', campaignId: 'c-hexalon', producerId: 'hexalon', formatId: 'branding', position: 2, start: '2026-11-01', end: '2026-12-20' },
  { id: 'p4', campaignId: 'c-synthavia', producerId: 'synthavia', formatId: 'branding', position: 3, start: '2026-10-21', end: '2026-12-31' },
  { id: 'p5', campaignId: 'c-zentriq', producerId: 'zentriq', formatId: 'branding', position: 4, start: '2026-11-15', end: '2027-01-10' },
  { id: 'p6', campaignId: 'c-fluxora', producerId: 'fluxora', formatId: 'branding', position: 5, start: '2026-11-01', end: '2026-12-15' },
  { id: 'p7', campaignId: 'c-draxium', producerId: 'draxium', formatId: 'branding', position: 6, start: '2026-10-01', end: '2026-12-31' },
  { id: 'p8', campaignId: 'c-kyvera', producerId: 'kyvera', formatId: 'branding', position: 7, start: '2026-11-01', end: '2026-12-31' },
  { id: 'p9', campaignId: 'c-orbiqa', producerId: 'orbiqa', formatId: 'branding', position: 2, start: '2026-12-21', end: '2027-01-31' },
  { id: 'p10', campaignId: 'c-quorvex', producerId: 'quorvex', formatId: 'branding', position: null, start: '2026-12-10', end: '2027-01-31' },
  // Nowe opony i Cena/jakość: tylko producent i model, bez kampanii. Okres = półrocze, za które płaci producent.
  { id: 'n1', producerId: 'synthavia', modelId: 'nebula-core', formatId: 'new', position: 1, start: '2026-07-01', end: '2026-12-31' },
  { id: 'n2', producerId: 'orbiqa', modelId: 'altara-2', formatId: 'new', position: 2, start: '2026-07-01', end: '2026-12-31' },
  { id: 'n3', producerId: 'quorvex', modelId: 'q-line-winter', formatId: 'new', position: 3, start: '2026-07-01', end: '2026-12-31' },
  { id: 'n4', producerId: 'hexalon', modelId: 'quasar-pro', formatId: 'new', position: 4, start: '2026-07-01', end: '2026-12-31' },
  { id: 'n5', producerId: 'trivolt', modelId: 'volt-t3', formatId: 'new', position: 5, start: '2026-07-01', end: '2026-12-31' },
  { id: 'n6', producerId: 'lumivo', modelId: 'lumen-3', formatId: 'new', position: 6, start: '2026-07-01', end: '2026-12-31' },
  { id: 'n7', producerId: 'zentriq', modelId: 'arc-z', formatId: 'new', position: 7, start: '2026-07-01', end: '2026-12-31' },
  { id: 'n8', producerId: 'kortexa', modelId: 'vertex-s', formatId: 'new', position: 8, start: '2026-07-01', end: '2026-12-31' },
  { id: 'v1', producerId: 'kyvera', modelId: 'kyra-lite', formatId: 'value', position: 1, start: '2026-07-01', end: '2026-12-31' },
  { id: 'v2', producerId: 'draxium', modelId: 'drax-core', formatId: 'value', position: 2, start: '2026-07-01', end: '2026-12-31' },
  { id: 'v3', producerId: 'mavrion', modelId: 'mavro-snow', formatId: 'value', position: 3, start: '2026-07-01', end: '2026-12-31' },
  { id: 'v4', producerId: 'plexio', modelId: 'plex-grip', formatId: 'value', position: 4, start: '2026-07-01', end: '2026-12-31' },
  // TOP 3. Premium · Zimowe 3/3, a od 20.12 kolizja na pozycji 3.
  { id: 'p22', campaignId: 'c-kortexa', producerId: 'kortexa', modelId: 'vertex-s', formatId: 'top3', top3Class: 'Premium', top3Season: 'Zimowe', position: 1, start: '2026-11-01', end: '2027-01-15' },
  { id: 'p23', campaignId: 'c-hexalon', producerId: 'hexalon', modelId: 'helios-link', formatId: 'top3', top3Class: 'Premium', top3Season: 'Zimowe', position: 2, start: '2026-11-01', end: '2026-12-20' },
  { id: 'p24', campaignId: 'c-synthavia', producerId: 'synthavia', modelId: 'nebula-deep', formatId: 'top3', top3Class: 'Premium', top3Season: 'Zimowe', position: 3, start: '2026-11-15', end: '2026-12-31' },
  { id: 'p25', campaignId: 'c-zentriq', producerId: 'zentriq', modelId: 'arc-z', formatId: 'top3', top3Class: 'Premium', top3Season: 'Zimowe', position: 3, start: '2026-12-20', end: '2027-01-10' },
  { id: 'p26', campaignId: 'c-synthavia', producerId: 'synthavia', modelId: 'nebula-orbit', formatId: 'top3', top3Class: 'Premium', top3Season: 'Całoroczne', position: 1, start: '2026-10-21', end: '2026-12-31' },
  { id: 'p27', campaignId: 'c-draxium', producerId: 'draxium', modelId: 'drax-core', formatId: 'top3', top3Class: 'Medium', top3Season: 'Zimowe', position: 1, start: '2026-10-01', end: '2026-12-31' },
  { id: 'p28', campaignId: 'c-fluxora', producerId: 'fluxora', modelId: 'flux-one', formatId: 'top3', top3Class: 'Medium', top3Season: 'Zimowe', position: 2, start: '2026-11-01', end: '2026-12-15' },
  { id: 'p29', campaignId: 'c-trivolt', producerId: 'trivolt', modelId: 'volt-t3', formatId: 'top3', top3Class: 'Medium', top3Season: 'Całoroczne', position: 1, start: '2026-12-01', end: '2027-01-15' },
  { id: 'p30', campaignId: 'c-mavrion', producerId: 'mavrion', modelId: 'mavro-snow', formatId: 'top3', top3Class: 'Budżet', top3Season: 'Zimowe', position: 1, start: '2026-11-01', end: '2026-12-31' },
  { id: 'p31', campaignId: 'c-kyvera', producerId: 'kyvera', modelId: 'kyra-lite', formatId: 'top3', top3Class: 'Budżet', top3Season: 'Zimowe', position: 2, start: '2026-11-01', end: '2026-12-31' },
  { id: 'p32', campaignId: 'c-kyvera', producerId: 'plexio', modelId: 'plex-grip', formatId: 'top3', top3Class: 'Budżet', top3Season: 'Zimowe', position: 3, start: '2026-11-01', end: '2026-12-31' },
]

// Oznaczenia: każda kampania (poza „Odrzucony”) ma oznaczenie na swoje daty (reguła R-F5: strona główna zawsze wymaga oznaczenia).
const badgePlacements = campaigns
  .filter((c) => c.status !== 'Odrzucony')
  .map((c, i) => ({ id: `b${i + 1}`, campaignId: c.id, producerId: c.producerId, formatId: 'badge', position: null, start: c.start, end: c.end }))

export const placements = [...homepagePlacements, ...badgePlacements]

// Budżety roczne 2026 i rozliczenia (fikcyjne kwoty z kursowego pliku Excel, w USD; warunki wymyślone).
export const budgets = [
  { producerId: 'kortexa', year: 2026, h1: 118000, h2: 164000, method: 'Faktura', invoiceStatus: 'wystawiona', invoice: 'FV/2026/11/014', resultsSettled: false, terms: 'Pakiet indywidualny na cały rok. Branding w obu sezonach, TOP 3 Premium zimą.' },
  { producerId: 'zentriq', year: 2026, h1: 96000, h2: 142000, method: 'Korekta', invoiceStatus: 'do wystawienia', invoice: '', resultsSettled: false, terms: 'Umowa grupy razem z marką Lumivo. Korekta po zakończeniu sezonu zimowego.' },
  { producerId: 'hexalon', year: 2026, h1: 53500, h2: 66500, method: 'Faktura', invoiceStatus: 'opłacona', invoice: 'FV/2026/10/007', resultsSettled: true, terms: 'Konkurs zimowy i branding listopad–grudzień.' },
  { producerId: 'quorvex', year: 2026, h1: 59000, h2: 59000, method: 'Faktura', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: 'Pakiet VIP od grudnia. Czekamy na potwierdzenie budżetu na H1 2027.' },
  { producerId: 'synthavia', year: 2026, h1: 49000, h2: 49000, method: 'Korekta', invoiceStatus: 'wystawiona', invoice: 'KOR/2026/11/003', resultsSettled: false, terms: 'Gadżet do każdego kompletu. Raport sprzedaży co miesiąc.' },
  { producerId: 'strativo', year: 2026, h1: 56000, h2: 56000, method: 'Korekta', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: 'Budżet do rozpisania. Brak media planu na 2026.' },
  { producerId: 'fluxora', year: 2026, h1: 43100, h2: 56000, method: 'KOR/FAK', invoiceStatus: 'do wystawienia', invoice: '', resultsSettled: false, terms: 'Część korektą, część fakturą marketingową.' },
  { producerId: 'draxium', year: 2026, h1: 39000, h2: 39000, method: 'Korekta', invoiceStatus: 'wystawiona', invoice: 'KOR/2026/10/011', resultsSettled: false, terms: 'Cashback producenta. My zapewniamy tylko widoczność.' },
  { producerId: 'novaryn', year: 2026, h1: 36640, h2: 39740, method: 'Korekta', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: '' },
  { producerId: 'orbiqa', year: 2026, h1: 28000, h2: 28000, method: 'KOR/FAK', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: 'Kampania do akceptacji, start po 20.12.' },
  { producerId: 'gridwell', year: 2026, h1: 14000, h2: 14000, method: 'Faktura', invoiceStatus: 'opłacona', invoice: 'FV/2026/06/021', resultsSettled: true, terms: '' },
  { producerId: 'kyvera', year: 2026, h1: 13200, h2: 13200, method: 'Rabat na fakturze', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: 'Wspólna kampania z marką Plexio.' },
  { producerId: 'brivant', year: 2026, h1: 12000, h2: 12000, method: 'Korekta', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: '' },
  { producerId: 'trivolt', year: 2026, h1: 10450, h2: 10450, method: 'Faktura', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: 'Kod rabatowy 10%. Rozliczenie po raporcie wykorzystania kodów.' },
  { producerId: 'lumivo', year: 2026, h1: 9500, h2: 6000, method: 'Faktura', invoiceStatus: 'opłacona', invoice: 'FV/2026/12/002', resultsSettled: true, terms: 'Marka w grupie Zentriq.' },
  { producerId: 'vantrel', year: 2026, h1: 3300, h2: 8800, method: 'Faktura', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: '' },
]
