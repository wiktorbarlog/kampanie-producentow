import { useEffect } from 'react'

/** Panel boczny (makieta). W etapie 2 zastąpi go Sheet z shadcn/ui. */
export function Drawer({ open, title, onClose, children, footer, size = 'lg' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Zamknij panel" className="absolute inset-0 bg-neutral-900/40" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-label={title} className={`relative flex h-full w-full flex-col bg-white ${size === 'sm' ? 'max-w-md' : 'max-w-[980px]'}`}>
        <header className="flex items-center gap-3 border-b border-neutral-200 px-4 py-4 md:px-6">
          <h2 className="flex-1 text-lg font-semibold">{title}</h2>
          <button type="button" autoFocus onClick={onClose} className="rounded-md border border-neutral-300 px-3 py-1 text-sm">
            Zamknij
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-neutral-200 bg-neutral-50 px-4 py-3 md:px-6">{footer}</footer>}
      </section>
    </div>
  )
}
