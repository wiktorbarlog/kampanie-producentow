import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

function Input({
  className,
  type,
  ...props
}) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 pr-2.5 pl-[15px] rounded-sm border-0 bg-field text-sm transition-colors outline-none placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 aria-invalid:outline aria-invalid:outline-1 aria-invalid:outline-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
