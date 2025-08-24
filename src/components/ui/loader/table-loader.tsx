import { Skeleton } from '../skeleton'

const TableSkeleton = () => {
  return (
    <div className="w-full border rounded-lg overflow-hidden">
      <div className="grid grid-cols-6 bg-muted/50 p-4">
        <Skeleton className="h-4 w-full col-span-1" />
        <Skeleton className="h-4 w-full col-span-1" />
        <Skeleton className="h-4 w-full col-span-1" />
        <Skeleton className="h-4 w-full col-span-1" />
        <Skeleton className="h-4 w-full col-span-1" />
        <Skeleton className="h-4 w-full col-span-1" />
      </div>
      {Array.from({ length: 6 }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid grid-cols-6 items-center gap-4 border-t p-4"
        >
          <Skeleton className="h-4 w-full col-span-1" />
          <Skeleton className="h-4 w-full col-span-1" />
          <Skeleton className="h-4 w-3/4 col-span-1" />
          <Skeleton className="h-4 w-1/2 col-span-1" />
          <Skeleton className="h-4 w-1/3 col-span-1" />
          <Skeleton className="h-4 w-1/4 col-span-1" />
        </div>
      ))}
    </div>
  )
}
export default TableSkeleton
