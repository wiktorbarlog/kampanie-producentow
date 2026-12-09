import { expect, test } from '@playwright/test'
import { MOBILE, ROUTES, box, choose, collectErrors, createPlan, go, login, pads, pickDate } from './helpers'

// Kryteria akceptacji z kompendium §13. Dane demo przesuwają się względem dzisiejszej daty,
// więc testy nie zakładają konkretnych dni, tylko scenariusze z seeda (Branding 7/8, Nowe 8/8, TOP 3 Premium · Zimowe 3/3).

test('AC-1: Branding ma najwyżej 8 pozycji i nie ma „+”', async ({ page }) => {
  await login(page)
  await go(page, 'strona-glowna')
  const branding = box(page, 'Branding')
  await expect(pads(branding)).toHaveCount(8)
  const add = branding.getByRole('button', { name: /Dodaj pozycję/ })
  await expect(add).toBeDisabled()
  await expect(add).toContainText('Branding ma maksymalnie 8 pozycji.')
})

test('AC-2: Branding tworzy oznaczenie na te same daty, a jego usunięcie jest zablokowane', async ({ page }) => {
  await login(page)
  const editor = await createPlan(page)
  await editor.getByRole('button', { name: '+ Zarezerwuj format' }).click()
  const dialog = page.getByRole('dialog', { name: 'Zarezerwuj format' })
  await dialog.getByRole('button', { name: 'Zapisz', exact: true }).click()

  const formats = editor.locator('section').filter({ has: page.getByRole('heading', { name: 'Formaty na stronie' }) })
  const branding = formats.getByRole('listitem').filter({ hasText: 'Branding · do rozmieszczenia' })
  const badge = formats.getByRole('listitem').filter({ hasText: 'Oznaczenie (wymagane przez Branding)' })
  await expect(badge).toBeVisible()
  const dates = (item) => item.locator('.font-mono').innerText()
  expect(await dates(badge)).toBe(await dates(branding))

  await badge.getByRole('button', { name: /^Oznaczenie/ }).click()
  await page.getByRole('button', { name: 'Usuń rezerwację' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Oznaczenie jest wymagane przez rezerwację na stronie głównej' })).toBeVisible()
})

test('AC-3: „+” w Nowe dodaje pozycję 9, „−” tylko dla pustej, pojemność nie spada poniżej 8', async ({ page }) => {
  await login(page)
  await go(page, 'strona-glowna')
  const nowe = box(page, 'Nowe opony samochodowe')
  await expect(pads(nowe)).toHaveCount(8)
  await expect(nowe.getByRole('button', { name: 'Usuń ostatnią pustą' })).toHaveCount(0)
  await nowe.getByRole('button', { name: 'Dodaj pozycję' }).click()
  await expect(nowe.getByRole('button', { name: 'Pozycja 9: wolna, przypisz' })).toBeVisible()
  await nowe.getByRole('button', { name: 'Usuń ostatnią pustą' }).click()
  await expect(pads(nowe)).toHaveCount(8)
  await expect(nowe.getByRole('button', { name: 'Usuń ostatnią pustą' })).toHaveCount(0)
})

test('AC-4: TOP 3 ma 27 padów na desktopie', async ({ page }) => {
  await login(page)
  await go(page, 'strona-glowna')
  await expect(pads(box(page, 'TOP 3')).filter({ visible: true })).toHaveCount(27)
})

test.describe('AC-4 mobile', () => {
  test.use({ viewport: MOBILE })
  test('TOP 3 ma 3 pady po wyborze klasy i sezonu', async ({ page }) => {
    await login(page)
    await go(page, 'strona-glowna')
    const top3 = box(page, 'TOP 3')
    await top3.getByRole('button', { name: 'Medium', exact: true }).click()
    await top3.getByRole('button', { name: 'Letnie', exact: true }).click()
    await expect(pads(top3).filter({ visible: true })).toHaveCount(3)
  })
})

test('AC-5: zajęta pozycja daje ostrzeżenie, kolizję na liście, a zmiana dat ją usuwa', async ({ page }) => {
  await login(page)
  const editor = await createPlan(page)
  await editor.getByRole('button', { name: '+ Zarezerwuj format' }).click()
  let dialog = page.getByRole('dialog', { name: 'Zarezerwuj format' })
  await choose(page, dialog, 'Branding', 'TOP 3')
  await choose(page, dialog, 'Do rozmieszczenia', /^1 · zajęta/)
  const warning = dialog.getByRole('status').filter({ hasText: 'Zapis utworzy kolizję.' })
  await expect(warning).toBeVisible()
  const [, dd, mm] = (await warning.innerText()).match(/–(\d\d)\.(\d\d)\./)
  await dialog.getByRole('button', { name: 'Zapisz mimo kolizji' }).click()
  await page.keyboard.press('Escape')

  await go(page, 'kalendarz')
  const conflicts = box(page, /^Kolizje/)
  const entry = conflicts.getByRole('listitem').filter({ hasText: 'TOP 3 · Premium · Zimowe · P1' }).filter({ hasText: 'Ondrix' })
  await expect(entry).toBeVisible()

  // Start dzień po końcu zajmującej rezerwacji.
  const today = new Date()
  const end = new Date(today.getFullYear() + (+mm < today.getMonth() + 1 ? 1 : 0), +mm - 1, +dd)
  const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1)
  await entry.getByRole('button', { name: 'Ondrix' }).click()
  const plan = page.getByRole('dialog').first()
  await plan.getByRole('button', { name: 'Edytuj' }).click()
  await plan.locator('section').filter({ has: page.getByRole('heading', { name: 'Formaty na stronie' }) }).getByRole('button', { name: /^TOP 3/ }).click()
  dialog = page.getByRole('dialog', { name: /^TOP 3/ })
  await pickDate(page, dialog.getByText('Od').locator('..').getByRole('button'), start)
  await expect(dialog.getByRole('status').filter({ hasText: 'Zapis utworzy kolizję.' })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Zapisz', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(entry).toHaveCount(0)
})

test('AC-6: zdanie warunków dosłownie jak w §8', async ({ page }) => {
  await login(page)
  const editor = await createPlan(page)
  await editor.getByRole('button', { name: 'Zimowe', exact: true }).click()
  await editor.getByRole('button', { name: 'Całoroczne', exact: true }).click()
  await editor.getByRole('button', { name: '4', exact: true }).click()
  await editor.getByLabel('Rozmiar od (cale)').fill('17')
  const preview = editor.getByRole('paragraph').filter({ hasText: /^Podgląd/i })
  await expect(preview).toHaveText(/Kup komplet \(4 szt\.\) produktów zimowych lub całorocznych marki Ondrix w rozmiarze 17″ i większym\.$/)
})

for (const [name, viewport] of [['desktop', undefined], ['mobile', MOBILE]]) {
  test.describe(`AC-7 ${name}`, () => {
    if (viewport) test.use({ viewport, hasTouch: true })
    test('„i” przy obu cashbackach działa', async ({ page }) => {
      await login(page)
      await go(page, 'media-plany')
      for (const label of ['Informacje: Cashback (zewnętrzny)', 'Informacje: Cashback / voucher (wewnętrzny)']) {
        const trigger = page.getByRole('button', { name: label }).first()
        await trigger.scrollIntoViewIfNeeded()
        const hint = page.locator('[data-slot=popover-content]').filter({ hasText: label.replace('Informacje: ', '') })
        if (viewport) {
          await trigger.tap()
          await expect(hint).toBeVisible()
        } else {
          await trigger.hover()
          await expect(hint).toBeVisible()
          await page.mouse.move(0, 0)
          await page.keyboard.press('Escape')
          await expect(hint).toHaveCount(0)
          await trigger.focus()
          await page.keyboard.press('Enter')
          await expect(hint).toBeVisible()
        }
        await page.keyboard.press('Escape')
        await expect(hint).toHaveCount(0)
      }
    })
  })
}

test('AC-8: producent z comboboxa jest tworzony i wybrany, duplikat zablokowany', async ({ page }) => {
  await login(page)
  const editor = await createPlan(page) // tworzy i wybiera „Ondrix”
  await editor.getByRole('button', { name: 'Zamknij' }).click()
  await page.getByRole('button', { name: 'Nowy media plan' }).click()
  const picker = page.getByRole('dialog', { name: 'Nowy media plan' }).locator('#mp-producerId')
  for (const duplicate of ['ondrix', 'ÓNDRIX', 'kortexa']) {
    await picker.fill(duplicate)
    await expect(page.getByRole('option', { name: /\+ Dodaj producenta/ })).toHaveCount(0)
  }
})

test('AC-9: kwoty w USD', async ({ page }) => {
  await login(page)
  await go(page, 'rozliczenia')
  const text = await page.locator('main').innerText()
  expect(text).toMatch(/\d{1,3}(?:\s\d{3})+\sUSD/)
  expect(text).not.toMatch(/\bzł\b|\bPLN\b/)
})

test('AC-10: dane zostają po odświeżeniu, „Przywróć dane demo” przywraca seed', async ({ page }) => {
  await login(page)
  await createPlan(page)
  await page.reload()
  await go(page, 'media-plany')
  const plan = page.getByRole('button', { name: 'Otwórz media plan: Ondrix – zima' })
  await expect(plan).toBeVisible()
  await page.getByRole('button', { name: 'Przywróć dane demo' }).click()
  await page.getByRole('dialog', { name: 'Przywrócić dane demo?' }).getByRole('button', { name: 'Przywróć', exact: true }).click()
  await expect(plan).toHaveCount(0)
})

for (const [name, viewport] of [['1440', { width: 1440, height: 900 }], ['375', MOBILE]]) {
  test.describe(`AC-11 ${name} px`, () => {
    test.use({ viewport })
    test('bez poziomego przewijania i bez błędów w konsoli', async ({ page }) => {
      const errors = collectErrors(page)
      await login(page)
      for (const route of ROUTES) {
        await go(page, route)
        await page.waitForTimeout(150)
        const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
        expect(sw, `#${route}`).toBeLessThanOrEqual(cw)
      }
      expect(errors).toEqual([])
    })
  })
}

test('AC-12: złe dane, konto Podgląd bez zapisu, wylogowanie', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('E-mail').fill('ktos@demo.example')
  await page.getByLabel('Hasło').fill('zle-haslo')
  await page.getByRole('button', { name: 'Zaloguj' }).click()
  await expect(page.getByRole('alert')).toBeVisible()

  await login(page, 'Podgląd')
  await go(page, 'media-plany')
  await expect(page.getByRole('button', { name: 'Nowy media plan' })).toHaveCount(0)
  await page.getByRole('button', { name: /^Otwórz media plan/ }).first().click()
  await expect(page.getByRole('dialog').getByText('Warunek dla klienta')).toBeVisible()
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Edytuj' })).toHaveCount(0)
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Zapisz', exact: true })).toHaveCount(0)
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: /^Konto:/ }).click()
  await page.getByRole('menuitem', { name: 'Wyloguj' }).click()
  await expect(page.getByRole('heading', { name: 'Zaloguj się' })).toBeVisible()
})

test('Producent z własnym kolorem HEX: walidacja, zapis i czytelny tekst', async ({ page }) => {
  await login(page)
  await go(page, 'rozliczenia')
  await page.getByRole('button', { name: '+ Producent' }).click()
  const add = page.getByRole('dialog', { name: 'Dodaj producenta' })
  await add.locator('#np-name').fill('Lumora')
  await add.locator('#np-color').fill('zly')
  await add.getByRole('button', { name: 'Dodaj producenta' }).click()
  await expect(add.getByRole('alert')).toHaveText('Kolor wpisz jako HEX, np. #1A73E8.')
  await add.locator('#np-color').fill('#F5C518')
  await expect(add.getByText('Lumora', { exact: true })).toHaveCSS('background-color', 'rgb(245, 197, 24)')
  await add.getByRole('button', { name: 'Dodaj producenta' }).click()
  await go(page, 'budzety/lumora')
  const chip = page.getByRole('heading', { level: 1 }).getByText('Lumora')
  await expect(chip).toHaveCSS('background-color', 'rgb(245, 197, 24)')
  await expect(chip).toHaveCSS('color', 'rgb(26, 26, 26)')
})

test('Rozliczenia i Budżety: podgląd, zmiany dopiero po „Edytuj”, „Anuluj” cofa, „Zapisz” zapisuje', async ({ page }) => {
  await login(page)
  await go(page, 'rozliczenia')
  await expect(page.getByRole('spinbutton', { name: 'H1: Brivant' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Edytuj' }).click()
  const h1 = page.getByRole('spinbutton', { name: 'H1: Brivant' })
  await h1.fill('15000')
  const bar = page.getByRole('region', { name: 'Zapis zmian' })
  await expect(bar).toContainText('niezapisane zmiany: 1 producent')
  await bar.getByRole('button', { name: 'Anuluj' }).click()
  await expect(h1).toHaveCount(0)
  const row = page.getByRole('row').filter({ hasText: 'Brivant' })
  await expect(row).toContainText(/12\s000\sUSD/)
  await page.getByRole('button', { name: 'Edytuj' }).click()
  await h1.fill('15000')
  await bar.getByRole('button', { name: 'Zapisz', exact: true }).click()
  await expect(bar).toHaveCount(0)
  await expect(row).toContainText(/15\s000\sUSD/)

  await go(page, 'budzety/brivant')
  const card = box(page, /^Rozliczenie/)
  await expect(card.getByRole('spinbutton')).toHaveCount(0)
  await card.getByRole('button', { name: 'Edytuj' }).click()
  await card.getByLabel('Nr faktury').fill('FV/TEST/1')
  await card.getByRole('button', { name: 'Zapisz', exact: true }).click()
  await expect(card).toContainText('FV/TEST/1')
  await expect(card.getByRole('textbox')).toHaveCount(0)
})

test('Niezapisane zmiany: zmiana zakładki pyta „Wyjść bez zapisu?”', async ({ page }) => {
  await login(page)
  await go(page, 'rozliczenia')
  await page.getByRole('button', { name: 'Edytuj' }).click()
  const h1 = page.getByRole('spinbutton', { name: 'H1: Brivant' })
  await h1.fill('15000')
  const nav = page.getByRole('navigation', { name: 'Widoki' })
  await nav.getByRole('link', { name: 'Budżety' }).click()
  const ask = page.getByRole('dialog', { name: 'Wyjść bez zapisu?' })
  await expect(ask).toBeVisible()
  await ask.getByRole('button', { name: 'Anuluj' }).click()
  await expect(page.getByRole('heading', { name: /^Rozliczenia/ })).toBeVisible()
  await expect(h1).toHaveValue('15000')
  await expect(page).toHaveURL(/#rozliczenia$/)

  await nav.getByRole('link', { name: 'Budżety' }).click()
  await page.getByRole('dialog', { name: 'Wyjść bez zapisu?' }).getByRole('button', { name: 'Wyjdź bez zapisu' }).click()
  await expect(page).toHaveURL(/#budzety$/)
  await go(page, 'rozliczenia')
  await expect(page.getByRole('row').filter({ hasText: 'Brivant' })).toContainText(/12\s000\sUSD/)
})
