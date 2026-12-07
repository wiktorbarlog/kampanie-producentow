import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'

/** Panel boczny na Sheet z shadcn/ui: tytuł, przewijana treść i stopka z akcjami. */
export function Drawer({ open, title, onClose, children, footer }) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent side="right" className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[980px]">
        <SheetHeader className="border-b">
          <SheetTitle className="pr-8 text-lg">{title}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6">{children}</div>
        {footer && <SheetFooter className="flex-row flex-wrap items-center justify-end border-t">{footer}</SheetFooter>}
      </SheetContent>
    </Sheet>
  )
}
