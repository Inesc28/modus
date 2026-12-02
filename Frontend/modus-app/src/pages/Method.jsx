import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, RefreshCw } from 'lucide-react';
import MethodCard from '../components/tasks/MethodCard';
import UrgencyBadge from '../components/tasks/UrgencyBadge';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import { tasksApi } from '../services/api';
import { formatDisplayDate } from '../utils/date';
import { getErrorMessage } from '../utils/validation';

export default function Method() {
  const [task, setTask] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const loadTask = useCallback(async () => {
    try {
      const { data } = await tasksApi.prioritized();
      setTask(data[0] ?? null);
      setStatus('ready');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    // La carga inicial solo actualiza estado cuando llega la respuesta HTTP.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTask();
  }, [loadTask]);

  return (
    <section className="space-y-5">
      <PageHeader
        eyebrow="Accesos cognitivos"
        title="Método Sugerido"
        description="La técnica de estudio recomendada para tu tarea más prioritaria."
      />

      {status === 'loading' && (
        <div className="h-48 animate-pulse rounded-card bg-slate-100" role="status">
          <span className="sr-only">Cargando método sugerido…</span>
        </div>
      )}

      {status === 'error' && (
        <Alert tone="error" title="No pudimos calcular el método">
          {errorMessage}
        </Alert>
      )}

      {status === 'ready' && !task && (
        <EmptyState
          icon={Layers}
          title="Aún no hay tareas"
          description="Registra una tarea para recibir una recomendación según el tipo de materia."
          action={
            <Link
              to="/board?nueva=1"
              className="inline-flex min-h-12 items-center rounded-lg bg-modus-oceano px-5 text-sm font-semibold text-white hover:bg-modus-prusia"
            >
              Registrar tarea
            </Link>
          }
        />
      )}

      {status === 'ready' && task && (
        <>
          <Card className="p-5">
            <p className="text-caption font-semibold uppercase tracking-[0.08em] text-modus-francia">
              Tarea prioritaria
            </p>
            <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-h2 text-modus-prusia">{task.title}</h2>
                <p className="mt-1 text-sm text-modus-muted">
                  {task.subject?.name} · vence el {formatDisplayDate(task.due_date)}
                </p>
              </div>
              <UrgencyBadge daysLeft={task.days_left} />
            </div>

            <Link
              to={`/tasks/${task.id}`}
              className="mt-3 inline-flex min-h-12 items-center text-sm font-semibold text-modus-oceano hover:underline"
            >
              Ver el detalle completo de la tarea
            </Link>
          </Card>

          <div className="max-w-3xl">
            <MethodCard subject={task.subject} />
          </div>
        </>
      )}

      {status === 'ready' && task && (
        <Button variant="ghost" onClick={loadTask}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Actualizar recomendación
        </Button>
      )}
    </section>
  );
}
