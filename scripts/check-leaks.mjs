// Kontrola wycieków: szuka zakazanych nazw w plikach, które trafiają do repozytorium.
// Wzorce są w pliku .leakcheck.local (poza repo, bo sama lista zawiera poufne nazwy).
// Format: jeden wzorzec w linii, `#` = komentarz. Dopasowanie bez wielkości liter i polskich znaków, na granicach słów.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'

const root = process.cwd()
const listFile = join(root, '.leakcheck.local')
if (!existsSync(listFile)) {
  console.error('Brak pliku .leakcheck.local z listą wzorców. Kontrola wycieków nie mogła się wykonać.')
  process.exit(2)
}

const normalize = (text) => text.normalize('NFKD').replace(/\p{M}/gu, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').toLowerCase()
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const patterns = readFileSync(listFile, 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => ({ raw: l, re: new RegExp(`(^|[^a-z0-9])${escape(normalize(l))}([^a-z0-9]|$)`) }))

const TEXT = new Set(['.js', '.jsx', '.mjs', '.ts', '.tsx', '.css', '.html', '.json', '.md', '.svg', '.txt', '.webmanifest'])
const targets = ['src', 'public', 'scripts', 'tests', 'index.html', 'README.md', 'package.json', 'vite.config.js', 'playwright.config.js']

const files = []
const walk = (p) => {
  if (!existsSync(p)) return
  if (statSync(p).isDirectory()) readdirSync(p).forEach((f) => walk(join(p, f)))
  else if (TEXT.has(extname(p))) files.push(p)
}
targets.forEach((t) => walk(join(root, t)))

let hits = 0
for (const file of files) {
  normalize(readFileSync(file, 'utf8'))
    .split('\n')
    .forEach((line, i) => {
      for (const p of patterns) {
        if (p.re.test(line)) {
          hits++
          console.error(`${relative(root, file)}:${i + 1}  wzorzec: ${p.raw}`)
        }
      }
    })
}

if (hits > 0) {
  console.error(`\nZnaleziono ${hits} trafień. Usuń je przed commitem.`)
  process.exit(1)
}
console.log(`Kontrola wycieków: ${files.length} plików, ${patterns.length} wzorców, 0 trafień.`)
