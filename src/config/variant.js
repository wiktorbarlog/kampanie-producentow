// Konfiguracja wariantu kursowego: waluta, etykiety, formaty, role.
// Repozytorium zawiera wyłącznie tę konfigurację. Wariant do pracy żyje w osobnym, prywatnym repo.

export const VARIANT = 'course'

export const CURRENCY = import.meta.env.VITE_APP_CURRENCY || 'USD'

export const APP_NAME = 'Kampanie producentów'

// Logo w nagłówku i na ekranie logowania. Tymczasowy przykład, do podmiany na finalne logo.
export const LOGO_SRC = '/logo.svg'

// Formaty w kolejności ważności: tak samo w kalendarzu i na stronie głównej.
// Nowe i Cena/jakość to proste pozycje „producent + model opony”, mniej ważne, domyślnie zwinięte.
export const FORMATS = [
  { id: 'branding', label: 'Branding', capacity: 8, extendable: false },
  { id: 'badge', label: 'Oznaczenia na listingu i karcie produktu', capacity: null, extendable: false },
  { id: 'top3', label: 'TOP 3', capacity: 3, extendable: false },
  { id: 'new', label: 'Nowe opony samochodowe', capacity: 8, extendable: true, simple: true },
  { id: 'value', label: 'Polecane modele: cena/jakość', capacity: 8, extendable: true, simple: true },
]

export const formatLabel = (id) => FORMATS.find((f) => f.id === id)?.label ?? id

// Okresy: producenci płacą za półrocze. H1 = Q1–Q2 (sezon letni, ok. mar–cze), H2 = Q3–Q4 (sezon zimowy, wrz–gru).
export const HALVES = [
  { value: 'h1', label: 'H1 · lato', from: '01-01', to: '06-30', season: { label: 'Sezon letni', from: '03-01', to: '06-30' } },
  { value: 'h2', label: 'H2 · zima', from: '07-01', to: '12-31', season: { label: 'Sezon zimowy', from: '09-01', to: '12-31' } },
  { value: 'rok', label: 'Cały rok', from: '01-01', to: '12-31' },
]

// Rozliczenia z producentami.
export const SETTLEMENT_METHODS = ['Faktura', 'Korekta', 'KOR/FAK', 'Rabat na fakturze', 'Bonus', 'Do ustalenia']
export const INVOICE_STATUSES = ['brak', 'do wystawienia', 'wystawiona', 'opłacona']

export const TOP3_CLASSES = ['Premium', 'Medium', 'Budżet']
export const TOP3_SEASONS = ['Letnie', 'Zimowe', 'Całoroczne']

export const CAMPAIGN_STATUSES = [
  'Szkic',
  'Do akceptacji',
  'Zaakceptowany',
  'W realizacji',
  'Zakończony',
  'Rozliczony',
  'Odrzucony',
]

// Typy kampanii: etykieta, skrót i tekst podpowiedzi „i”.
export const PROMOTION_TYPES = {
  contest: { label: 'Konkurs wewnętrzny', short: 'Konkurs wewn.', hint: 'Konkurs organizujemy my. Nagrody przyznajemy zwycięzcom według regulaminu.' },
  contest_external: { label: 'Konkurs zewnętrzny', short: 'Konkurs zewn.', hint: 'Organizatorem jest producent. Klient rejestruje się u producenta, a nagrody przyznaje i wysyła producent. Zwykle jedna taka kampania w sezonie.' },
  cashback_internal: { label: 'Cashback / voucher (wewnętrzny)', short: 'Cashback wewn.', hint: 'Organizatorem jesteśmy my. Wysyłamy voucher lub zwrot każdemu klientowi, który spełni warunki.' },
  cashback_external: { label: 'Cashback (zewnętrzny)', short: 'Cashback zewn.', hint: 'Organizatorem jest producent. Klient rejestruje zakup u producenta i od niego dostaje gwarantowaną nagrodę. My nie wysyłamy nagród.' },
  gift: { label: 'Gadżet gwarantowany', short: 'Gadżet', hint: 'Po zakupie wysyłamy klientowi gwarantowany gadżet.' },
  discount: { label: 'Rabat lub kod rabatowy', short: 'Rabat', hint: 'Klient dostaje rabat na produkty z kampanii: automatycznie (%) albo po wpisaniu kodu.' },
  custom: { label: 'Niestandardowa', short: 'Niestandardowa', hint: 'Kampania na innych zasadach. Opisz, kto organizuje, kto przekazuje nagrodę i co dostaje klient.' },
  none: { label: 'Tylko widoczność', short: 'Widoczność', hint: 'Kampania bez nagrody dla klienta: tylko ekspozycja na stronie.' },
}

// Widoki aplikacji w kolejności nawigacji. Pierwszy jest stroną startową (po zalogowaniu i pod logo). Użytkownicy są w menu konta, nie w pasku.
export const NAV = [
  { id: 'strona-glowna', label: 'Strona główna' },
  { id: 'kalendarz', label: 'Kalendarz formatów' },
  { id: 'media-plany', label: 'Media plany' },
  { id: 'budzety', label: 'Budżety' },
  { id: 'rozliczenia', label: 'Rozliczenia' },
]
export const HIDDEN_ROUTES = ['uzytkownicy']

// Role. Podgląd: tylko odczyt, akcje ukryte, baner z informacją.
export const ROLES = {
  editor: { label: 'Edycja', hint: 'Może dodawać i zmieniać producentów, media plany, formaty i użytkowników.' },
  viewer: { label: 'Podgląd', hint: 'Tylko odczyt. Nie widzi przycisków zapisu i dodawania.' },
}

// Konta demo są wypisane pod formularzem logowania tylko w wariancie kursowym.
// W wersji na realnych danych (etap 9) logowanie przejmuje prawdziwa baza, a te dane znikają.
export const SHOW_DEMO_ACCOUNTS = VARIANT === 'course'

// Media plany (kompendium §10): słowniki z podpowiedziami. Dozwolony jest też dowolny tekst.
export const PACKAGE_NAMES = ['Pakiet podstawowy', 'Pakiet rozszerzony', 'Pakiet indywidualny', 'VIP']

export const ACTION_CATEGORIES = [
  'Visibility', 'Marketing Automation', 'E-Merchandising', 'Performance marketing', 'Social Media', 'Sell-Out',
  'Content Marketing', 'Video', 'Influencer', 'Radio', 'TV', 'Allegro ADS', 'Affiliation', 'Akcja jubileuszowa', 'YouTube', 'Display',
]

export const ACTIONS = [
  'Branding Serwisu', 'LandingPage', 'Notyfikacja na karcie produktu', 'Oznaczenie na listingu', 'Pozycjonowanie Sekcja Polecane',
  'Pozycjonowanie Polecane cena / jakość', 'Pozycjonowanie TOP3', 'Pozycjonowanie GEOBOX', 'E-mail marketing', 'Facebook ADS',
  'Google ADS Search Generic', 'Facebook', 'Instagram', 'Wsparcie odsprzedaży', 'Konkurs', 'Test produktu (video)',
  'Lokowanie u ambasadora', 'Sponsoring pogody', 'Dodatkowa widoczność w ramach akcji specjalnej',
]

// Pakiety: „+ wstaw pakiet…” dopisuje działania [kategoria, działanie, informacje].
const BASIC = [
  ['Visibility', 'Branding Serwisu'],
  ['Visibility', 'LandingPage'],
  ['Visibility', 'Notyfikacja na karcie produktu'],
  ['Marketing Automation', 'E-mail marketing', '2x w czasie trwania kampanii'],
  ['E-Merchandising', 'Oznaczenie na listingu'],
  ['E-Merchandising', 'Pozycjonowanie Sekcja Polecane'],
  ['Performance marketing', 'Facebook ADS', 'Budżet: 5 000'],
  ['Social Media', 'Facebook', '2x podczas trwania akcji'],
  ['Social Media', 'Instagram', '2x podczas trwania akcji'],
]
export const PACKAGES = {
  'Pakiet podstawowy': BASIC,
  'Pakiet rozszerzony': [
    ...BASIC.map(([c, a, i]) =>
      a === 'E-mail marketing' ? [c, a, '4x: start, 2× przypomnienie, koniec'] : a === 'Facebook ADS' ? [c, a, 'Budżet: 10 000'] : c === 'Social Media' ? [c, a, '3x podczas trwania akcji'] : [c, a, i],
    ),
    ['E-Merchandising', 'Pozycjonowanie TOP3'],
    ['Performance marketing', 'Google ADS Search Generic'],
    ['Sell-Out', 'Wsparcie odsprzedaży', 'Do ustalenia'],
  ],
}

// Format podpowiadany z nazwy działania (reguła R-F6).
export const ACTION_FORMAT = {
  'Branding Serwisu': 'branding',
  'Pozycjonowanie Sekcja Polecane': 'new',
  'Pozycjonowanie Polecane cena / jakość': 'value',
  'Pozycjonowanie TOP3': 'top3',
  'Oznaczenie na listingu': 'badge',
}

// Typy, które wymagają nagrody / linku rejestracji (kompendium §7).
export const PRIZE_TYPES = ['contest', 'cashback_internal', 'cashback_external', 'contest_external', 'gift']
export const EXTERNAL_TYPES = ['cashback_external', 'contest_external']
