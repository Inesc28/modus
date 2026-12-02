import { Layers } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';

export default function Board() {
  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-h1 text-modus-prusia">Tablero de Prioridades</h1>
        <p className="text-sm text-modus-muted">
          Tus tareas ordenadas por urgencia y dificultad.
        </p>
      </header>

      <EmptyState
        icon={Layers}
        title="Aún no hay tareas"
        description="Cuando registres una tarea aparecerá aquí ordenada de mayor a menor prioridad."
      />
    </section>
  );
}
