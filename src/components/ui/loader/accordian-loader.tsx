import { Skeleton } from '../skeleton'
export function AccordionSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="w-full space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-md border p-4 space-y-2 shadow-sm dark:bg-gray-900"
        >
          {/* Accordion Trigger Skeleton */}
          <Skeleton className="h-5 w-3/4" />

          {/* Accordion Content Skeleton */}
          <div className="space-y-1 pl-4">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}
