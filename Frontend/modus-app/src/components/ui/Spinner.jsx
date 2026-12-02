import { Loader2 } from 'lucide-react';

export default function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`${className} animate-spin text-modus-oceano`} aria-hidden="true" />;
}

export function FullPageLoader({ label = 'Cargando…' }) {
  return (
    <div className="grid min-h-screen place-items-center bg-modus-surface" role="status">
      <div className="flex flex-col items-center gap-3 text-modus-muted">
        <Spinner className="h-8 w-8" />
        <span className="text-sm">{label}</span>
      </div>
    </div>
  );
}

export function PageLoader({ label = 'Cargando…' }) {
  return (
    <div
      className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-modus-muted"
      role="status"
    >
      <Spinner />
      <span>{label}</span>
    </div>
  );
}
