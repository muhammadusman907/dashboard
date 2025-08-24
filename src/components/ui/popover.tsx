// 'use client'

// import * as React from 'react'
// import * as PopoverPrimitive from '@radix-ui/react-popover'
// import { ChevronRight } from 'lucide-react'
// import { cn } from '../utils/cn'

// const Popover = PopoverPrimitive.Root

// const PopoverTrigger = React.forwardRef<
//   React.ElementRef<typeof PopoverPrimitive.Trigger>,
//   React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>
// >(({ className, children, ...props }, ref) => {
//   // Ensure children is a single element
//   const triggerContent =
//     React.Children.count(children) === 1 ? children : <div>{children}</div>

//   return (
//     <PopoverPrimitive.Trigger
//       ref={ref}
//       className={cn(
//         'flex items-center gap-2 p-2 font-medium transition-all',
//         'hover:bg-gray-100 rounded-md text-sm',
//         className
//       )}
//       {...props}
//     >
//       {triggerContent}
//       <ChevronRight
//         className={cn(
//           'h-5 w-5 text-gray-500 transition-transform duration-300',
//           'data-[state=open]:rotate-90'
//         )}
//       />
//     </PopoverPrimitive.Trigger>
//   )
// })
// PopoverTrigger.displayName = PopoverPrimitive.Trigger.displayName

// const PopoverContent = React.forwardRef<
//   React.ElementRef<typeof PopoverPrimitive.Content>,
//   React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
// >(({ className, align = 'center', sideOffset = 4, ...props }, ref) => (
//   <PopoverPrimitive.Content
//     ref={ref}
//     align={align}
//     sideOffset={sideOffset}
//     className={cn(
//       'z-50 w-72 rounded-md border bg-white p-4 text-gray-700 shadow-md outline-none',
//       'data-[state=open]:animate-fade-out data-[state=closed]:animate-fade-out',
//       className
//     )}
//     {...props}
//   >
//     <div>{props.children}</div>
//   </PopoverPrimitive.Content>
// ))
// PopoverContent.displayName = PopoverPrimitive.Content.displayName

// export { Popover, PopoverTrigger, PopoverContent }
import * as React from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'

import { cn } from '../utils/cn'

const Popover = PopoverPrimitive.Root

const PopoverTrigger = PopoverPrimitive.Trigger

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = 'center', sideOffset = 4, ...props }, ref) => (
  <>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        'z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        className
      )}
      {...props}
    />
  </>
))
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export { Popover, PopoverTrigger, PopoverContent }
