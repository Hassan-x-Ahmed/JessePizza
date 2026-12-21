export default function DishCardSkeleton() {
  return (
    <div aria-hidden="true" className="grid animate-pulse grid-cols-[6.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-1 sm:gap-0">
      <div className="aspect-square rounded-lg bg-rule sm:aspect-[16/10] sm:rounded-xl" />
      <div className="space-y-2 sm:px-1 sm:pt-4">
        <div className="h-6 w-2/3 rounded bg-rule" />
        <div className="h-4 w-full rounded bg-rule/70" />
        <div className="h-4 w-1/2 rounded bg-rule/70" />
      </div>
    </div>
  )
}
