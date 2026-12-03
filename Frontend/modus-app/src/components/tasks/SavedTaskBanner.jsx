import { CheckCircle2, X } from 'lucide-react';

export default function SavedTaskBanner({ title, onDismiss }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-card border border-green-200 bg-green-50 px-4 py-3"
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-modus-success" aria-hidden="true" />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-modus-success">Tarea guardada</p>
        <p className="text-sm text-modus-muted">«{title}» ya aparece en tu tablero.</p>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Cerrar confirmación"
        className="-mr-2 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-modus-muted hover:bg-green-100"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
