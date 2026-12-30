const Box = ({ className }: { className: string }) => <div className={`animate-pulse rounded-2xl bg-white/5 ${className}`} />;

/** Same shape as the dashboard, so nothing jumps when data arrives. */
export function DashboardSkeleton() {
  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 pb-12" aria-busy="true" aria-label="Loading dashboard">
      <Box className="h-12" />
      <div className="py-4"><Box className="mx-auto aspect-square w-[min(344px,88vw)] !rounded-full" /></div>
      <Box className="h-[262px]" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => <Box key={i} className="h-44 last:col-span-2 lg:last:col-span-1" />)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Box key={i} className="h-80" />)}</div>
    </main>
  );
}
