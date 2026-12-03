import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CalendarClock,
  Layers,
  Plus,
  RefreshCw,
  SearchX,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import SavedTaskBanner from '../components/tasks/SavedTaskBanner';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskFormModal from '../components/tasks/TaskFormModal';
import TaskItem from '../components/tasks/TaskItem';
import TaskListSkeleton from '../components/tasks/TaskListSkeleton';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import { scheduleApi, subjectsApi, tasksApi } from '../services/api';
import { getErrorMessage } from '../utils/validation';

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
  const [searchParams, setSearchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  );
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [savedTask, setSavedTask] = useState(null);
  const [welcome, setWelcome] = useState(() => {
    if (location.state?.welcome) return true;
    return sessionStorage.getItem('modus_welcome') === '1';
  });

  useEffect(() => {
    sessionStorage.removeItem('modus_welcome');
  }, []);

  const modalOpen = searchParams.get('nueva') === '1';

  const openModal = () => setSearchParams({ nueva: '1' });
  const closeModal = () => setSearchParams({}, { replace: true });

  const loadBoard = useCallback(async () => {
    const [tasksResult, subjectsResult, summaryResult] = await Promise.allSettled([
      tasksApi.prioritized(),
      subjectsApi.list(),
      scheduleApi.summary(),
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

    setSubjects(
      subjectsResult.status === 'fulfilled' ? subjectsResult.value.data : [],
    );
    setSummary(summaryResult.status === 'fulfilled' ? summaryResult.value.data : null);
  }, []);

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

  const handleRetry = () => {
    setStatus('loading');
    setErrorMessage('');
    loadBoard();
  };

  const handleSaved = (task) => {
    setSavedTask(task.title);
    closeModal();
    loadBoard();
  };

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

      if (difficultyFilter !== 'all' && task.difficulty !== difficultyFilter) {
        return false;
      }

      if (!term) return true;

      return (
        normalizeText(task.title).includes(term) ||
        normalizeText(task.subject?.name).includes(term)
      );
    });
  }, [tasks, subjectFilter, difficultyFilter, searchQuery]);

  const hasActiveFilters =
    subjectFilter !== 'all' || difficultyFilter !== 'all' || normalizeText(searchQuery) !== '';

  return (
    <section className="space-y-5">
      {welcome && (
        <Alert tone="success" title="Cuenta creada">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>Tu espacio académico está listo. Empieza registrando una tarea.</span>
            <Button variant="ghost" onClick={() => setWelcome(false)}>
              Entendido
            </Button>
          </div>
        </Alert>
      )}

      {savedTask && (
        <SavedTaskBanner title={savedTask} onDismiss={() => setSavedTask(null)} />
      )}

      <PageHeader
        eyebrow="Planificador semestral"
        title="Tablero de Prioridades"
        description="Tus tareas ordenadas por fecha límite y dificultad."
        actions={
          <Button onClick={openModal}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Registrar tarea
          </Button>
        }
      />

      <section
        aria-label="Cómo se calcula la prioridad"
        className="rounded-card p-5 text-white shadow-card sm:p-6"
        style={{
          background: 'linear-gradient(135deg, #0B2C48 0%, #215185 60%, #4473B9 100%)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-pill bg-modus-pervinca px-3 py-1 text-caption font-bold text-modus-prusia">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Priorización automática
            </span>
            <h2 className="mt-3 text-h2 text-white">Prioridad = urgencia × dificultad</h2>
            <p className="mt-1 text-sm text-white/85">
              Primero la fecha límite más cercana; si empatan, la dificultad más alta.
            </p>
          </div>

          <dl className="flex gap-2">
            <div className="rounded-lg bg-white/10 px-4 py-3 text-center">
              <dt className="text-caption text-white/80">Pendientes</dt>
              <dd className="text-2xl font-bold tabular-nums">{tasks.length}</dd>
            </div>
            {summary && (
              <div className="rounded-lg bg-white/10 px-4 py-3 text-center">
                <dt className="text-caption text-white/80">Libres / sem</dt>
                <dd className="text-2xl font-bold tabular-nums">{summary.free_hours}h</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
          <p className="flex items-center gap-2 text-caption text-white/75">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            {summary
              ? `Calculado sobre ${summary.window_start}–${summary.window_end}`
              : 'Configura tu horario para calcular tus horas libres.'}
          </p>
          <Button variant="light" onClick={handleRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Actualizar
          </Button>
        </div>
      </section>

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
            <Button onClick={openModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Registrar tarea
            </Button>
          }
        />
      )}

      {status === 'ready' && tasks.length > 0 && (
        <div className="grid items-start gap-5 xl:grid-cols-12">
          <div className="space-y-4 xl:col-span-8">
            <TaskFilters
              subjects={filterSubjects}
              subjectValue={subjectFilter}
              onSubjectChange={setSubjectFilter}
              difficulty={difficultyFilter}
              onDifficultyChange={setDifficultyFilter}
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
                  hasActiveFilters ? (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setSubjectFilter('all');
                        setDifficultyFilter('all');
                      }}
                    >
                      Limpiar filtros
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
          </div>

          <aside className="space-y-4 xl:col-span-4">
            <Card className="p-5">
              <h2 className="text-h3 text-modus-prusia">Registrar tarea</h2>
              <p className="mt-1 text-sm text-modus-muted">
                Agrega una entrega con su fecha límite y dificultad.
              </p>
              <Button fullWidth className="mt-4" onClick={openModal}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nueva tarea
              </Button>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-h3 text-modus-prusia">Disponibilidad semanal</h2>
                <Link
                  to="/schedule"
                  className="text-sm font-semibold text-modus-oceano hover:underline"
                >
                  Ver horario
                </Link>
              </div>

              {summary ? (
                <>
                  <p className="mt-3 text-display font-bold text-modus-prusia">
                    {summary.free_hours}h
                  </p>
                  <p className="text-sm text-modus-muted">
                    libres entre {summary.window_start} y {summary.window_end}
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-lg bg-modus-pervinca/40 px-3 py-2">
                      <dt className="text-caption text-modus-muted">Clases</dt>
                      <dd className="font-semibold text-modus-prusia">{summary.class_hours}h</dd>
                    </div>
                    <div className="rounded-lg bg-modus-pervinca/40 px-3 py-2">
                      <dt className="text-caption text-modus-muted">Trabajo</dt>
                      <dd className="font-semibold text-modus-prusia">{summary.work_hours}h</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p className="mt-2 text-sm text-modus-muted">
                  Registra tus clases y tu trabajo para calcular tus horas libres reales.
                </p>
              )}

              <Link
                to="/schedule"
                className="mt-3 inline-flex min-h-12 items-center text-sm font-semibold text-modus-oceano hover:underline"
              >
                Configurar horario
              </Link>
            </Card>
          </aside>
        </div>
      )}

      <TaskFormModal open={modalOpen} onClose={closeModal} onSaved={handleSaved} />
    </section>
  );
}
