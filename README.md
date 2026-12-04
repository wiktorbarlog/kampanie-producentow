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

## Stan
Etap 1: makieta lo-fi wszystkich widoków na danych demonstracyjnych, ekran logowania i widok „Użytkownicy”.

## Stack
Vite + React (JavaScript), Tailwind CSS v4. W kolejnych etapach: shadcn/ui (Base UI), własny design system. Hosting: Vercel (deploy z GitHuba).

## Uruchomienie lokalne
```bash
npm install
npm run dev
```
