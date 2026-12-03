/** Przełącznik segmentowy (makieta). W etapie 2 zastąpi go ToggleGroup z shadcn/ui. */
export function Segmented({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-md bg-neutral-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`flex-none rounded px-3 py-1 text-sm ${o.value === value ? 'bg-white font-medium text-neutral-900' : 'text-neutral-600'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
