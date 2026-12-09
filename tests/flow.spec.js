import { expect, test } from '@playwright/test'
import { MOBILE, box, choose, collectErrors, go, login, pads, pickDate } from './helpers'

// Pełny flow z kompendium §13 (W3 i scenariusz wideo), od czystej przeglądarki, na 1440 i 375 px.

for (const [name, viewport] of [['1440 px', { width: 1440, height: 900 }], ['375 px', MOBILE]]) {
  test.describe(`Flow §13 · ${name}`, () => {
    test.use({ viewport })
    test('kroki 1–10', async ({ page }) => {
      test.setTimeout(90_000)
      const errors = collectErrors(page)
      const formats = (editor) => editor.locator('section').filter({ has: page.getByRole('heading', { name: 'Formaty na stronie' }) })

      // 1. Logowanie kontem Edycja → Strona główna z seed, potem Kalendarz formatów.
      await login(page)
      await expect(box(page, 'Branding')).toBeVisible()
      await go(page, 'kalendarz')
      await expect(box(page, /^Kolizje/)).toBeVisible()

      // 2. Rozliczenia → „+ Producent”: Ondrix (Premium).
      await go(page, 'rozliczenia')
      await page.getByRole('button', { name: '+ Producent' }).click()
      const add = page.getByRole('dialog', { name: 'Dodaj producenta' })
      await add.locator('#np-name').fill('Ondrix')
      await choose(page, add, 'Wybierz segment…', 'Premium')
      await add.getByRole('button', { name: 'Dodaj producenta' }).click()
      await expect(page.getByText('Dodano producenta')).toBeVisible()

      // 3. Nowy media plan z warunkami i podglądem zdania.
      await go(page, 'media-plany')
      await page.getByRole('button', { name: 'Nowy media plan' }).click()
      let editor = page.getByRole('dialog', { name: 'Nowy media plan' })
      await editor.locator('#mp-producerId').fill('Ondr')
      await page.getByRole('option', { name: 'Ondrix', exact: true }).click()
      await editor.locator('#mp-name').fill('Ondrix – zima')
      await editor.getByLabel('Koszt kampanii (USD)').fill('12000')
      await choose(page, editor, 'Tylko widoczność', 'Konkurs wewnętrzny')
      await editor.locator('#mp-prize').fill('20 × 500 USD')
      await editor.getByRole('button', { name: 'Zimowe', exact: true }).click()
      await editor.getByRole('button', { name: 'Całoroczne', exact: true }).click()
      await editor.getByRole('button', { name: '4', exact: true }).click()
      await editor.getByLabel('Rozmiar od (cale)').fill('17')
      await expect(editor.getByRole('paragraph').filter({ hasText: /^Podgląd/i })).toHaveText(/Kup komplet \(4 szt\.\) produktów zimowych lub całorocznych marki Ondrix w rozmiarze 17″ i większym\.$/)
      await editor.getByRole('button', { name: 'Zapisz', exact: true }).click()
      // Zapisany plan otwiera się w podsumowaniu z warunkiem dla klienta; „Edytuj” wraca do formularza.
      editor = page.getByRole('dialog', { name: /^Ondrix – zima/ })
      await expect(editor.getByText('Kup komplet (4 szt.) produktów zimowych lub całorocznych marki Ondrix w rozmiarze 17″ i większym.')).toBeVisible()
      await editor.getByRole('button', { name: 'Edytuj' }).click()

      // 4. Branding z media planu → automatyczne oznaczenie.
      await editor.getByRole('button', { name: '+ Zarezerwuj format' }).click()
      await page.getByRole('dialog', { name: 'Zarezerwuj format' }).getByRole('button', { name: 'Zapisz', exact: true }).click()
      await expect(formats(editor).getByText('Oznaczenie (wymagane przez Branding)')).toBeVisible()
      await page.keyboard.press('Escape')

      // 5. Strona główna: Branding 7/8 → pozycja 8 → 8/8, bez dziewiątej, z podpowiedzią.
      await go(page, 'strona-glowna')
      const branding = box(page, 'Branding')
      await expect(branding.getByText('7/8')).toBeVisible()
      await branding.getByRole('button', { name: 'Pozycja 8: wolna, przypisz' }).click()
      let dialog = page.getByRole('dialog', { name: 'Branding · pozycja 8' })
      await choose(page, dialog, 'Wybierz producenta…', 'Ondrix')
      await expect(dialog.getByRole('combobox').filter({ hasText: 'Ondrix – zima' })).toBeVisible() // jedyna kampania wybiera się sama
      await expect(dialog.getByRole('status')).toHaveCount(0)
      await dialog.getByRole('button', { name: 'Zapisz', exact: true }).click()
      await expect(branding.getByText('8/8 · brak wolnych pozycji')).toBeVisible()
      await expect(pads(branding)).toHaveCount(8)
      await expect(branding.getByRole('button', { name: /Dodaj pozycję/ })).toContainText('Branding ma maksymalnie 8 pozycji.')

      // 6. Nowe 8/8: „+” → pozycja 9 → Ondrix i nowy model „Ondrix Aero 2”.
      const nowe = box(page, 'Nowe opony samochodowe')
      await nowe.getByRole('button', { name: 'Dodaj pozycję' }).click()
      await nowe.getByRole('button', { name: 'Pozycja 9: wolna, przypisz' }).click()
      dialog = page.getByRole('dialog', { name: /pozycja 9/ })
      await choose(page, dialog, 'Wybierz producenta…', 'Ondrix')
      await dialog.getByPlaceholder('np. Nebula Core').fill('Ondrix Aero 2')
      await page.getByRole('option', { name: '+ Dodaj model „Ondrix Aero 2”' }).click()
      await dialog.getByRole('button', { name: 'Zapisz', exact: true }).click()
      await expect(nowe.getByRole('button', { name: 'Pozycja 9: Ondrix' })).toBeVisible()

      // 7. TOP 3 · Premium · Zimowe: zajęta pozycja 1 → ostrzeżenie → zapis → pad „Kolizja”.
      await go(page, 'media-plany')
      await page.getByRole('button', { name: 'Otwórz media plan: Ondrix – zima' }).click()
      await editor.getByRole('button', { name: 'Edytuj' }).click()
      await editor.getByRole('button', { name: '+ Zarezerwuj format' }).click()
      dialog = page.getByRole('dialog', { name: 'Zarezerwuj format' })
      await choose(page, dialog, 'Branding', 'TOP 3')
      await choose(page, dialog, 'Do rozmieszczenia', /^1 · zajęta/)
      const warning = dialog.getByRole('status').filter({ hasText: 'Zapis utworzy kolizję.' })
      await expect(warning).toBeVisible()
      const [, dd, mm] = (await warning.innerText()).match(/–(\d\d)\.(\d\d)\./)
      await dialog.getByRole('button', { name: 'Zapisz mimo kolizji' }).click()
      await page.keyboard.press('Escape')
      await go(page, 'strona-glowna')
      await expect(box(page, 'TOP 3').getByRole('button', { name: /^Pozycja 1: .*Ondrix/ }).filter({ visible: true })).toHaveCount(1)
      await expect(box(page, 'TOP 3').getByText('Kolizja').filter({ visible: true })).toHaveCount(1)

      // 8. Kalendarz: tory i nowa kolizja; zmiana dat TOP 3 ją usuwa.
      await go(page, 'kalendarz')
      const entry = box(page, /^Kolizje/).getByRole('listitem').filter({ hasText: 'TOP 3 · Premium · Zimowe · P1' }).filter({ hasText: 'Ondrix' })
      await expect(entry).toBeVisible()
      const today = new Date()
      const end = new Date(today.getFullYear() + (+mm < today.getMonth() + 1 ? 1 : 0), +mm - 1, +dd)
      await entry.getByRole('button', { name: 'Ondrix' }).click()
      await page.getByRole('dialog').first().getByRole('button', { name: 'Edytuj' }).click()
      await formats(page.getByRole('dialog').first()).getByRole('button', { name: /^TOP 3/ }).click()
      dialog = page.getByRole('dialog', { name: /^TOP 3/ })
      await pickDate(page, dialog.getByText('Od').locator('..').getByRole('button'), new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1))
      await dialog.getByRole('button', { name: 'Zapisz', exact: true }).click()
      await page.keyboard.press('Escape')
      await expect(entry).toHaveCount(0)

      // 9. Budżety: koszt nowej kampanii w sumie producenta.
      await go(page, 'budzety/ondrix')
      await expect(page.locator('main')).toContainText(/W media planach\s*12\s000\sUSD/i)

      // 10. Odświeżenie: dane zostają.
      await page.reload()
      await go(page, 'media-plany')
      await expect(page.getByRole('button', { name: 'Otwórz media plan: Ondrix – zima' })).toBeVisible()
      expect(errors).toEqual([])
    })
  })
}
