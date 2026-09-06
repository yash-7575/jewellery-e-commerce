export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-56 bg-creamDark" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 border border-black/5 bg-white/60" />
        ))}
      </div>
      <div className="h-64 border border-black/5 bg-white/60" />
    </div>
  );
}
