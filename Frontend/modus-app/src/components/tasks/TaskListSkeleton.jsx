export default function TaskListSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-3" role="status">
      <span className="sr-only">Cargando tareas…</span>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="flex gap-3 rounded-card border border-modus-pervinca bg-white p-4 shadow-card sm:gap-4 sm:p-5"
        >
          <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-slate-200" />
          <div className="flex-1 space-y-3">
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
