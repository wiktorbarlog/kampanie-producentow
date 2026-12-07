import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'

/** Szuflada edytora (components.md §2.10): Sheet z prawej, lewe rogi zaokrąglone, stopka na tle karty. */
export function Drawer({ open, title, onClose, children, footer }) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent side="right" className="gap-0 overflow-hidden bg-background data-[side=right]:w-full data-[side=right]:sm:max-w-245 md:rounded-l-2xl">
        <SheetHeader className="p-[25px]">
          <SheetTitle className="pr-8 text-h2">{title}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-[25px] pb-[25px]">{children}</div>
        {footer && (
          <SheetFooter className="flex-row flex-wrap items-center justify-end gap-2 bg-card px-[15px] py-[15px] md:px-[25px]">{footer}</SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
