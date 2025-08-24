import { Skeleton } from '../skeleton'
interface CardSkeletonProps {
  className?: string
}
const CardSkeleton = ({ className }: CardSkeletonProps) => {
  return (
    <div
      className={`grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 ${className}`}
    >
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border bg-white p-4 shadow-sm dark:bg-gray-900 space-y-3"
        >
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-8 w-full rounded-md" />
        </div>
      ))}
    </div>
  )
}
export default CardSkeleton
