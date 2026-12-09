import { expect } from '@playwright/test'

export const MOBILE = { width: 375, height: 812 }
export const ROUTES = ['strona-glowna', 'kalendarz', 'media-plany', 'budzety', 'rozliczenia']

/** Logowanie kontem demo (karta pod formularzem wypełnia pola). Każdy test ma czystą przeglądarkę, jak incognito. */
export async function login(page, account = 'Edycja') {
  await page.goto('/')
  await page.getByRole('button', { name: new RegExp(`^${account}`) }).click()
  await page.getByRole('button', { name: 'Zaloguj' }).click()
  await expect(page.getByRole('heading', { name: 'Strona główna', level: 1 })).toBeVisible()
}

export const go = async (page, route) => {
  await page.goto(`/#${route}`)
  await expect(page.locator('main')).toBeVisible()
}

/** Karta (Box) po tytule. */
export const box = (page, title) => page.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) })

/** Pady pozycji w karcie: „Pozycja N: …”. */
export const pads = (scope) => scope.getByRole('button', { name: /^Pozycja \d+:/ })

/** Wybór w Select (Base UI): klik w trigger z bieżącą wartością, potem opcja. */
export async function choose(page, scope, current, option) {
  await scope.getByRole('combobox').filter({ hasText: current }).first().click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

/**
 * Nowy media plan z nowym producentem dodanym z comboboxa (AC-8). Zostawia edytor otwarty na zapisanym planie.
 */
export async function createPlan(page, { producer = 'Ondrix', name = 'Ondrix – zima' } = {}) {
  await go(page, 'media-plany')
  await page.getByRole('button', { name: 'Nowy media plan' }).click()
  const editor = page.getByRole('dialog', { name: 'Nowy media plan' })
  const picker = editor.locator('#mp-producerId')
  await picker.fill(producer)
  await page.getByRole('option', { name: `+ Dodaj producenta „${producer}”` }).click()
  await expect(picker).toHaveValue(producer)
  await editor.locator('#mp-name').fill(name)
  await editor.getByRole('button', { name: 'Zapisz', exact: true }).click()
  // Po zapisie edytor otwiera się ponownie na zapisanym planie (tytuł = nazwa kampanii).
  // Zapisany plan otwiera się w podsumowaniu; „Edytuj” przełącza na formularz (D-29).
  const saved = page.getByRole('dialog', { name: new RegExp(`^${name}`) })
  await expect(saved.getByText('Warunek dla klienta')).toBeVisible()
  await saved.getByRole('button', { name: 'Edytuj' }).click()
  return saved
}

/** Zbiera błędy konsoli i wyjątki strony. */
export function collectErrors(page) {
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']

/** Wybór daty w DatePicker: otwiera kalendarz, przewija miesiące do celu i klika dzień. */
export async function pickDate(page, trigger, date) {
  await trigger.click()
  const pop = page.locator('[data-slot=popover-content]').last()
  const label = new RegExp(`${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`)
  for (let i = 0; i < 24 && !(await pop.getByRole('button', { name: label }).count()); i++) {
    await pop.getByRole('button', { name: 'Przejdź do następnego miesiąca' }).click()
  }
  await pop.getByRole('button', { name: label }).first().click()
}
