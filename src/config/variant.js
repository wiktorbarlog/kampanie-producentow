// Konfiguracja wariantu kursowego: waluta, etykiety, formaty, role.
// Repozytorium zawiera wyłącznie tę konfigurację. Wariant do pracy żyje w osobnym, prywatnym repo.

export const VARIANT = 'course'

export const CURRENCY = import.meta.env.VITE_APP_CURRENCY || 'USD'

export const APP_NAME = 'Kampanie producentów'

// Logo w nagłówku i na ekranie logowania. Tymczasowy przykład, do podmiany na finalne logo.
export const LOGO_SRC = '/logo.svg'

// Formaty na stronie głównej w kolejności sekcji. Branding i TOP 3 mają stałą pojemność, Nowe i Cena/jakość można rozszerzać.
export const FORMATS = [
  { id: 'branding', label: 'Branding', capacity: 8, extendable: false },
  { id: 'new', label: 'Nowe', capacity: 8, extendable: true },
  { id: 'value', label: 'Polecane modele: cena/jakość', capacity: 8, extendable: true },
  { id: 'top3', label: 'TOP 3', capacity: 3, extendable: false },
  { id: 'badge', label: 'Oznaczenie na listingu i karcie produktu', capacity: null, extendable: false },
]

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
  contest: { label: 'Konkurs', short: 'Konkurs', hint: 'Konkurs organizujemy my. Nagrody przyznajemy zwycięzcom według regulaminu.' },
  cashback_internal: { label: 'Cashback / voucher (wewnętrzny)', short: 'Cashback wewn.', hint: 'Organizatorem jesteśmy my. Wysyłamy voucher lub zwrot każdemu klientowi, który spełni warunki.' },
  cashback_external: { label: 'Cashback (zewnętrzny)', short: 'Cashback zewn.', hint: 'Organizatorem jest producent. Klient rejestruje zakup u producenta i od niego dostaje gwarantowaną nagrodę. My nie wysyłamy nagród.' },
  contest_external: { label: 'Konkurs zewnętrzny', short: 'Konkurs zewn.', hint: 'Organizatorem jest producent. Klient rejestruje się u producenta, a nagrody przyznaje i wysyła producent. Zwykle jedna taka kampania w sezonie.' },
  gift: { label: 'Gadżet gwarantowany', short: 'Gadżet', hint: 'Po zakupie wysyłamy klientowi gwarantowany gadżet.' },
  discount: { label: 'Rabat lub kod rabatowy', short: 'Rabat', hint: 'Klient dostaje rabat na produkty z kampanii: automatycznie (%) albo po wpisaniu kodu.' },
  custom: { label: 'Niestandardowa', short: 'Niestandardowa', hint: 'Kampania na innych zasadach. Opisz, kto organizuje, kto przekazuje nagrodę i co dostaje klient.' },
  none: { label: 'Tylko widoczność', short: 'Widoczność', hint: 'Kampania bez nagrody dla klienta: tylko ekspozycja na stronie.' },
}

// Widoki aplikacji w kolejności nawigacji.
export const NAV = [
  { id: 'kalendarz', label: 'Kalendarz formatów' },
  { id: 'strona-glowna', label: 'Strona główna' },
  { id: 'media-plany', label: 'Media plany' },
  { id: 'producenci', label: 'Producenci' },
  { id: 'budzety', label: 'Budżety' },
  { id: 'uzytkownicy', label: 'Użytkownicy' },
]

// Role. Podgląd: tylko odczyt, akcje ukryte, baner z informacją.
export const ROLES = {
  editor: { label: 'Edycja', hint: 'Może dodawać i zmieniać producentów, media plany, formaty i użytkowników.' },
  viewer: { label: 'Podgląd', hint: 'Tylko odczyt. Nie widzi przycisków zapisu i dodawania.' },
}

// Konta demo są wypisane pod formularzem logowania tylko w wariancie kursowym.
// W wersji na realnych danych (etap 9) logowanie przejmuje prawdziwa baza, a te dane znikają.
export const SHOW_DEMO_ACCOUNTS = VARIANT === 'course'
