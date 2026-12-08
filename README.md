# Kampanie producentów

Aplikacja do planowania kampanii producentów na stronie głównej sklepu internetowego: kto zajmuje które miejsce (branding, sekcje polecane, TOP 3, oznaczenia), w jakich dniach i na jakich zasadach. Zastępuje ręczne arkusze z kalendarzem formatów i media planami.

> Projekt końcowy kursu Product Lab AI. Wszyscy producenci, modele i kwoty w aplikacji są fikcyjne.

## Demo
- Aplikacja: https://kampanie-producentow.vercel.app
- Wideo: (wkrótce)

## Logowanie (konta demo)
Konta demo są też wypisane pod formularzem logowania. Kliknięcie konta wypełnia pola.

| Rola | Login | Hasło | Co może |
|---|---|---|---|
| Edycja | `edycja@demo.example` | `demo-edycja-2026` | wszystko: dodawanie i zmiany |
| Podgląd | `podglad@demo.example` | `demo-podglad-2026` | tylko odczyt |

W wersji kursowej logowanie działa w przeglądarce i tylko symuluje role na fikcyjnych danych.

## Pełny flow (około 3 minut)
1. Otwórz aplikację i zaloguj się kontem **Edycja** → Strona główna na dziś z danymi demo; obok Kalendarz formatów z całym sezonem i listą kolizji.
2. **Rozliczenia** → „+ Producent”: dodaj „Ondrix” (segment Premium).
3. **Media plany** → „Nowy media plan”: producent Ondrix, nazwa „Ondrix – zima”, koszt 12 000 USD, typ „Konkurs wewnętrzny”, nagroda „20 × 500 USD”, warunki: 4 szt., sezony Zimowe i Całoroczne, rozmiar od 17″. Podgląd pokazuje: „Kup komplet (4 szt.) produktów zimowych lub całorocznych marki Ondrix w rozmiarze 17″ i większym.” Zapisz.
4. W tym media planie: „Formaty na stronie” → „+ Zarezerwuj format” → Branding → Zapisz. Pojawia się „Oznaczenie (wymagane przez Branding)”.
5. **Strona główna**: Branding ma 7/8. Kliknij wolną pozycję 8 → producent Ondrix (jego jedyna kampania wybiera się sama) → Zapisz. Licznik 8/8, dziewiątej pozycji nie ma, podpowiedź o limicie.
6. Nowe opony samochodowe (8/8): „Dodaj pozycję” → pozycja 9 → producent Ondrix, wpisz model „Ondrix Aero 2” („+ Dodaj model”) → Zapisz.
7. Media plan Ondrix → „+ Zarezerwuj format” → TOP 3 · Premium · Zimowe, pozycja 1 (zajęta) → ostrzeżenie o kolizji → „Zapisz mimo kolizji”. Na stronie głównej pad P1 pokazuje „Kolizja”.
8. **Kalendarz formatów**: kampania na torach Branding P8, Nowe P9 i TOP 3, kolizja na liście. Zmiana dat rezerwacji TOP 3 (start po końcu zajętej) usuwa kolizję.
9. **Budżety** → Ondrix: koszt 12 000 USD w media planach.
10. Odśwież stronę: dane zostają. „Przywróć dane demo” w stopce wraca do danych startowych.

## Co działa
- Strona główna na wybrany dzień (widok startowy): pady Brandingu (8), TOP 3 (3 klasy × 3 sezony), Nowe i Cena/jakość z „+” i „−”, przypisywanie pozycji z ostrzeżeniem o kolizji.
- Kalendarz formatów: tory pozycji w półroczach H1/H2, obłożenie na dziś, lista kolizji.
- Media plany: edytor z typem kampanii, warunkami promocji (zdanie na żywo), działaniami i pakietami, rezerwacją formatów; oznaczenie tworzy się automatycznie. „Pobierz” zapisuje media plan jako Excel (.xlsx) albo PDF.
- Budżety (karta producenta: umowa, media plany na osi roku, rozliczenie, ustalenia) i Rozliczenia (umowy, faktury, wyniki, dodawanie producenta).
- Dane zapisują się w przeglądarce (`localStorage`) i zostają po odświeżeniu. W stopce: „Przywróć dane demo”.
- Motyw jasny i ciemny (menu konta).

## Stack
Vite + React (JavaScript), Tailwind CSS v4, shadcn/ui (Base UI), lucide-react, write-excel-file (eksport .xlsx), Playwright (testy), design system „Sequencer” (tokeny w `src/styles/tokens.css`). Hosting: Vercel (deploy z GitHuba).

## Uruchomienie lokalne
```bash
npm install
npm run dev
```

## Testy
Testy Playwright sprawdzają kryteria akceptacji AC-1…AC-12 (limity pozycji, oznaczenie przy brandingu, kolizje, zdanie warunków, ikonki „i”, dodawanie producenta, kwoty w USD, zapis danych, układ 375 i 1440 px bez błędów w konsoli, role kont demo).
```bash
npx playwright install chromium   # jednorazowo
npm test                          # lokalnie (uruchamia serwer Vite)
PW_BASE_URL=https://kampanie-producentow.vercel.app npm test   # na wersji produkcyjnej
```
`npm run check:leaks` sprawdza, czy w repo nie ma zakazanych nazw (lista wzorców jest poza repo).
