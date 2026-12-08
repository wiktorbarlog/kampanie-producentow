/** Nazwa do porównań: bez wielkości liter, polskich znaków i nadmiarowych spacji (duplikaty producentów, AC-8). */
export function normalizeName(name) {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function slugify(name) {
  return normalizeName(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'producent'
}

/** „X” / „X i Y” / „X, Y i Z” */
export function joinAnd(list) {
  if (list.length <= 1) return list.join('')
  return `${list.slice(0, -1).join(', ')} i ${list.at(-1)}`
}

const SEASON_PLURAL = { Letnie: 'letnich', Zimowe: 'zimowych', Całoroczne: 'całorocznych' }
const SEASON_SINGULAR = { Letnie: 'letniego', Zimowe: 'zimowego', Całoroczne: 'całorocznego' }

/**
 * Zdanie warunków promocji (kompendium §8, AC-6):
 * „Kup komplet (4 szt.) produktów zimowych lub całorocznych marki XYZ w rozmiarze 17″ i większym.”
 */
export function conditionsSentence({ minQty = 1, seasons = [], brands = [], models = [], minSize, maxSize, other } = {}) {
  const qty = +minQty || 1
  const one = qty === 1
  const qtyText = qty === 4 ? 'komplet (4 szt.)' : `${qty} szt.`
  const noun = one ? 'produktu' : 'produktów'
  const forms = one ? SEASON_SINGULAR : SEASON_PLURAL
  const seasonText = seasons.length > 0 && seasons.length < 3 ? ` ${seasons.map((s) => forms[s]).join(' lub ')}` : ''
  const brandText = brands.length ? ` ${brands.length === 1 ? 'marki' : 'marek'} ${joinAnd(brands)}` : ''
  const modelText = models.length ? ` z modeli: ${models.join(', ')}` : ''
  let sizeText = ''
  if (minSize && maxSize) sizeText = ` w rozmiarach ${minSize}–${maxSize}″`
  else if (minSize) sizeText = ` w rozmiarze ${minSize}″ i większym`
  else if (maxSize) sizeText = ` w rozmiarze do ${maxSize}″`
  const main = `Kup ${qtyText} ${noun}${seasonText}${brandText}${modelText}${sizeText}.`
  const extra = other?.trim() ? ` ${other.trim().replace(/[.]?$/, '.')}` : ''
  return main + extra
}

// Kolor producenta jako HEX (pole w „Dodaj producenta”).
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

/** „1a73e8”, „#1A73E8”, „#17e” → „#1a73e8”. Niepoprawny zapis → null. */
export function normalizeHex(value) {
  const m = String(value ?? '').trim().match(HEX)
  if (!m) return null
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]
  return `#${h.toLowerCase()}`
}
