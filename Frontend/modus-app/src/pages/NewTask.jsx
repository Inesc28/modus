import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NewTask() {
  return (
    <section className="space-y-5">
      <Link
        to="/board"
        className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-modus-oceano hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver al tablero
      </Link>

      <header>
        <h1 className="text-h1 text-modus-prusia">Registrar tarea</h1>
        <p className="text-sm text-modus-muted">
          Pantalla en construcción: aquí irá el formulario de tareas.
        </p>
      </header>
    </section>
  );
}
