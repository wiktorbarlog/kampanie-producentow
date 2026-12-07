import { createCn } from 'cn/config'

// Łączenie klas Tailwind. Nazwy typografii z design systemu (text-h1, text-label, text-num…) to rozmiary czcionki,
// nie kolory: bez tej konfiguracji cn usuwał je przy konflikcie z klasą koloru (np. text-muted-foreground).
export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [{ text: ['display', 'h1', 'h2', 'h3', 'lead', 'body', 'ui', 'label', 'caption', 'num', 'stat'] }],
    },
  },
})
