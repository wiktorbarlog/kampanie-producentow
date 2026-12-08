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

## Co działa
- Kalendarz formatów: tory pozycji w półroczach H1/H2, obłożenie na dziś, lista kolizji.
- Strona główna na wybrany dzień: pady Brandingu (8), TOP 3 (3 klasy × 3 sezony), Nowe i Cena/jakość z „+” i „−”, przypisywanie pozycji z ostrzeżeniem o kolizji.
- Media plany: edytor z typem kampanii, warunkami promocji (zdanie na żywo), działaniami i pakietami, rezerwacją formatów; oznaczenie tworzy się automatycznie. „Pobierz” zapisuje media plan jako Excel (.xlsx) albo PDF.
- Budżety (karta producenta z modelami) i Rozliczenia (umowy, faktury, wyniki).
- Dane zapisują się w przeglądarce (`localStorage`) i zostają po odświeżeniu. W stopce: „Przywróć dane demo”.
- Motyw jasny i ciemny (menu konta).

## Stack
Vite + React (JavaScript), Tailwind CSS v4, shadcn/ui (Base UI), lucide-react, design system „Sequencer” (tokeny w `src/styles/tokens.css`). Hosting: Vercel (deploy z GitHuba).

## Uruchomienie lokalne
```bash
npm install
npm run dev
```
