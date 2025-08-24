// 'use client'

// import * as React from 'react'
// import * as ProgressPrimitive from '@radix-ui/react-progress'

// import { cn } from '../utils/cn'

// const Progress = React.forwardRef<
//   React.ElementRef<typeof ProgressPrimitive.Root>,
//   React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
// >(({ className, value, ...props }, ref) => (
//   <div className=" flex flex-col w-full gap-1">
//     {/* <p className=" w-full text-right text-xs ">{value}%</p> */}
//     <ProgressPrimitive.Root
//       ref={ref}
//       className={cn(
//         'relative h-2 w-full overflow-hidden rounded-full bg-secondary',
//         className
//       )}
//       {...props}
//     >
//       <ProgressPrimitive.Indicator
//         className="h-full w-full flex-1 bg-primary transition-all"
//         style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
//       />
//     </ProgressPrimitive.Root>
//   </div>
// ))
// Progress.displayName = ProgressPrimitive.Root.displayName

// export { Progress }

'use client'

import * as React from 'react'
import * as ProgressPrimitive from '@radix-ui/react-progress'
import { cn } from '../utils/cn'
// import { cn } from '../utils/cn'

interface CustomProgressProps
  extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  indicatorColor: string
}
const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  CustomProgressProps
>(({ className, value, indicatorColor, ...props }, ref) => (
  <ProgressPrimitive.Root
    ref={ref}
    className={cn(
      'relative h-4 w-full overflow-hidden rounded-full bg-secondary',
      className
    )}
    {...props}
  >
    <ProgressPrimitive.Indicator
      className={`h-full w-full flex-1  transition-all ${indicatorColor}`}
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </ProgressPrimitive.Root>
))
Progress.displayName = ProgressPrimitive.Root.displayName

export { Progress }
