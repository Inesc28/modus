import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { BookOpen, RefreshCw } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { getSubjectType } from '../components/subjects/subjectTypes';
import { subjectsApi } from '../services/api';
import { getErrorMessage } from '../utils/validation';

export default function Subjects() {
  const { searchQuery = '' } = useOutletContext() ?? {};
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      subjectsApi
        .list()
        .then(({ data }) => {
          setSubjects(Array.isArray(data) ? data : []);
          setError('');
        })
        .catch((requestError) => {
          setSubjects([]);
          setError(getErrorMessage(requestError, 'No se pudieron cargar tus asignaturas.'));
        })
        .finally(() => {
          setLoading(false);
        }),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  const reload = () => {
    setLoading(true);
    setError('');
    load();
  };

  const term = searchQuery.trim();
  const filtered = useMemo(() => {
    if (!term) return subjects;
    const normalized = term.toLowerCase();
    return subjects.filter((subject) => subject.name.toLowerCase().includes(normalized));
  }, [subjects, term]);

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-h1 text-modus-prusia">Mis asignaturas</h1>
        <p className="text-sm text-modus-muted">
          Tus materias clasificadas como teóricas, prácticas o numéricas.
        </p>
      </header>

      {loading ? (
        <Card
          className="flex items-center justify-center gap-3 py-12 text-sm text-modus-muted"
          role="status"
        >
          <Spinner />
          <span>Cargando asignaturas…</span>
        </Card>
      ) : error ? (
        <Card className="space-y-4 px-6 py-10 text-center">
          <p role="alert" className="text-sm text-modus-error">
            {error}
          </p>
          <Button variant="secondary" onClick={reload}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </Button>
        </Card>
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Aún no hay asignaturas"
          description="Aquí verás las materias que registres."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Sin resultados"
          description={`No encontramos asignaturas que coincidan con «${term}».`}
        />
      ) : (
        <>
          <p className="text-sm text-modus-muted">
            {term
              ? `${filtered.length} de ${subjects.length} asignaturas`
              : `${subjects.length} ${subjects.length === 1 ? 'asignatura' : 'asignaturas'}`}
          </p>

          <ul className="space-y-2">
            {filtered.map((subject) => {
              const type = getSubjectType(subject.type);

              return (
                <li key={subject.id}>
                  <Card className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-modus-pervinca text-modus-prusia">
                        <BookOpen className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="truncate text-sm font-medium text-modus-text">
                        {subject.name}
                      </span>
                    </div>
                    <Badge tone={type.tone}>{type.label}</Badge>
                  </Card>
                </li>
              );
            })}
          </ul>

          <p className="text-xs text-modus-muted">
            La gestión completa de asignaturas estará disponible próximamente.
          </p>
        </>
      )}
    </section>
  );
}
