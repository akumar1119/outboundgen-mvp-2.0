import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-3 py-1 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-gray-900 aria-invalid:ring-red-500/20 dark:aria-invalid:ring-red-500/40 aria-invalid:border-red-500 transition-colors overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 [a&]:hover:bg-blue-200 dark:[a&]:hover:bg-blue-800",
        secondary:
          "border-transparent bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100 [a&]:hover:bg-gray-200 dark:[a&]:hover:bg-gray-600",
        destructive:
          "border-transparent bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100 [a&]:hover:bg-red-200 dark:[a&]:hover:bg-red-800",
        outline:
          "border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300 bg-transparent [a&]:hover:bg-gray-100 dark:[a&]:hover:bg-gray-700 [a&]:hover:text-gray-100",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot : "span"
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props} />
  )
}

export { Badge, badgeVariants }