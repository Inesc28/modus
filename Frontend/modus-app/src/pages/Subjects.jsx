import { BookOpen } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';

export default function Subjects() {
  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-h1 text-modus-prusia">Mis Asignaturas</h1>
        <p className="text-sm text-modus-muted">
          Tus materias clasificadas como teóricas, prácticas o numéricas.
        </p>
      </header>

      <EmptyState
        icon={BookOpen}
        title="Aún no hay asignaturas"
        description="Aquí verás las materias que registres."
      />
    </section>
  );
}
