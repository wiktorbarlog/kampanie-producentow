// Fikcyjni użytkownicy wariantu kursowego. Hasła są publiczne z założenia (konto demo dla oceniających):
// nie chronią żadnych danych, bo cała aplikacja działa na danych demonstracyjnych.
export const users = [
  { id: 'u1', name: 'Ola Demo', email: 'edycja@demo.example', password: 'demo-edycja-2026', role: 'editor', demo: true, lastLogin: '2026-12-03' },
  { id: 'u2', name: 'Marek Demo', email: 'podglad@demo.example', password: 'demo-podglad-2026', role: 'viewer', demo: true, lastLogin: '2026-12-02' },
  { id: 'u3', name: 'Ewa Przykładowa', email: 'ewa@demo.example', role: 'editor', lastLogin: '2026-11-28' },
  { id: 'u4', name: 'Tomasz Przykładowy', email: 'tomasz@demo.example', role: 'viewer', lastLogin: null },
]
