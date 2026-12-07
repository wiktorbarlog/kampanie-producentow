import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({
  className,
  ...props
}) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full resize-y px-[15px] py-2.5 rounded-sm border-0 bg-field text-sm transition-colors outline-none placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 aria-invalid:outline aria-invalid:outline-1 aria-invalid:outline-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
