import { Skeleton } from '../skeleton'

type Props = {
  count?: number
}

export default function StatusCardSkeleton({ count = 4 }: Props) {
  return (
    <div className="flex gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-muted rounded-md p-0 flex flex-col items-center justify-center h-14 w-32"
        >
          <Skeleton className="h-6 w-12 mb-1" />
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  )
}
