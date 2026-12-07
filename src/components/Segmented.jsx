import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

/** Przełącznik segmentowy na ToggleGroup z shadcn/ui. Zawsze jedna opcja wybrana. */
export function Segmented({ label, options, value, onChange }) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      value={[String(value)]}
      onValueChange={(v) => {
        const next = v.find((x) => x !== String(value))
        if (next != null) onChange(options.find((o) => String(o.value) === next).value)
      }}
      className="max-w-full overflow-x-auto"
    >
      {options.map((o) => (
        <ToggleGroupItem key={o.value} value={String(o.value)} className="flex-none">
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
