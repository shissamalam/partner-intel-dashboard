export function SkeletonCard() {
  return (
    <div className="rounded-lg border border-navy-700 bg-navy-900/50 p-3.5 space-y-2.5">
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-3 w-full mt-1" />
      <div className="flex gap-2 mt-2">
        <div className="skeleton h-3 w-16" />
        <div className="skeleton h-3 w-12" />
      </div>
    </div>
  );
}
