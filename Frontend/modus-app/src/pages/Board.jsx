import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { AlertCircle, Layers, Plus, SearchX, WifiOff } from 'lucide-react';
import SavedTaskBanner from '../components/tasks/SavedTaskBanner';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskItem from '../components/tasks/TaskItem';
import TaskListSkeleton from '../components/tasks/TaskListSkeleton';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { subjectsApi, tasksApi } from '../services/api';
import { getErrorMessage } from '../utils/validation';

const primaryLinkClass =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-modus-oceano px-5 text-sm font-semibold text-white transition-colors hover:bg-modus-prusia';

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function subjectsFromTasks(tasks) {
  const seen = new Map();

  for (const task of tasks) {
    if (task.subject && !seen.has(task.subject.id)) {
      seen.set(task.subject.id, task.subject);
    }
  }

  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

export default function Board() {
  const { searchQuery = '' } = useOutletContext() ?? {};
  const location = useLocation();

  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  );
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [savedTask, setSavedTask] = useState(location.state?.savedTask ?? null);

  const loadBoard = useCallback(async () => {
    const [tasksResult, subjectsResult] = await Promise.allSettled([
      tasksApi.prioritized(),
      subjectsApi.list(),
    ]);

    if (tasksResult.status === 'fulfilled') {
      setTasks(tasksResult.value.data);
      setStatus('ready');
      setIsOffline(false);
    } else {
      setStatus('error');
      setErrorMessage(getErrorMessage(tasksResult.reason));
      setIsOffline(
        (typeof navigator !== 'undefined' && !navigator.onLine) ||
          !tasksResult.reason?.response,
      );
    }

    if (subjectsResult.status === 'fulfilled') {
      setSubjects(subjectsResult.value.data);
    } else {
      setSubjects([]);
    }
  }, []);

  const handleRetry = () => {
    setStatus('loading');
    setErrorMessage('');
    loadBoard();
  };

  useEffect(() => {
    // La carga inicial solo actualiza estado cuando llega la respuesta HTTP.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadBoard();
  }, [loadBoard]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const filterSubjects = useMemo(() => {
    if (subjects.length > 0) {
      return [...subjects].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    }

    return subjectsFromTasks(tasks);
  }, [subjects, tasks]);

  const visibleTasks = useMemo(() => {
    const term = normalizeText(searchQuery);

    return tasks.filter((task) => {
      if (subjectFilter !== 'all' && String(task.subject?.id) !== subjectFilter) {
        return false;
      }

      if (!term) return true;

      return (
        normalizeText(task.title).includes(term) ||
        normalizeText(task.subject?.name).includes(term)
      );
    });
  }, [tasks, subjectFilter, searchQuery]);

  const hasActiveFilters = subjectFilter !== 'all' || normalizeText(searchQuery) !== '';

  return (
    <section className="space-y-5">
      {savedTask && <SavedTaskBanner title={savedTask} onDismiss={() => setSavedTask(null)} />}

      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-h1 text-modus-prusia">Tablero de Prioridades</h1>
          <p className="text-sm text-modus-muted">
            Tus tareas ordenadas por urgencia y dificultad.
          </p>
        </div>

        <Link to="/tasks/new" className={`${primaryLinkClass} shrink-0`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Registrar tarea
        </Link>
      </header>

      {isOffline && status === 'ready' && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-card border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-modus-warning"
        >
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Sin conexión. Revisa tu red; las tareas que ya estaban cargadas siguen visibles.
          </span>
        </div>
      )}

      {status === 'loading' && <TaskListSkeleton />}

      {status === 'error' && (
        <EmptyState
          icon={isOffline ? WifiOff : AlertCircle}
          title={isOffline ? 'Sin conexión' : 'No pudimos cargar el tablero'}
          description={
            isOffline
              ? 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.'
              : errorMessage
          }
          action={
            <Button variant="secondary" onClick={handleRetry}>
              Reintentar
            </Button>
          }
        />
      )}

      {status === 'ready' && tasks.length === 0 && (
        <EmptyState
          icon={Layers}
          title="Aún no hay tareas"
          description="Cuando registres una tarea aparecerá aquí ordenada por fecha y dificultad."
          action={
            <Link to="/tasks/new" className={primaryLinkClass}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Registrar tarea
            </Link>
          }
        />
      )}

      {status === 'ready' && tasks.length > 0 && (
        <>
          <TaskFilters
            subjects={filterSubjects}
            value={subjectFilter}
            onChange={setSubjectFilter}
            visibleCount={visibleTasks.length}
            totalCount={tasks.length}
          />

          {visibleTasks.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Sin resultados"
              description={
                hasActiveFilters
                  ? 'Ninguna tarea coincide con la búsqueda o el filtro. Prueba con otro término o cambia la asignatura.'
                  : 'No hay tareas para mostrar.'
              }
              action={
                subjectFilter !== 'all' ? (
                  <Button variant="ghost" onClick={() => setSubjectFilter('all')}>
                    Quitar filtro de asignatura
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <ol className="space-y-3">
              {visibleTasks.map((task, index) => (
                <TaskItem key={task.id} task={task} position={index + 1} />
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
