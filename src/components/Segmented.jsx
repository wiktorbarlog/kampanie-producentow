import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

/** SegmentedControl (components.md §3.11) na ToggleGroup z shadcn/ui. Zawsze jedna opcja wybrana. */
export function Segmented({ label, options, value, onChange }) {
  return (
    <ToggleGroup
      aria-label={label}
      spacing={0}
      value={[String(value)]}
      onValueChange={(v) => {
        const next = v.find((x) => x !== String(value))
        if (next != null) onChange(options.find((o) => String(o.value) === next).value)
      }}
      className="max-w-full gap-1 overflow-x-auto rounded-md bg-secondary p-1"
    >
      {options.map((o) => (
        <ToggleGroupItem
          key={o.value}
          value={String(o.value)}
          className="h-8 flex-none rounded-sm px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-transparent hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground"
        >
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
