import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CalendarDays, Sparkles } from 'lucide-react';
import DifficultyBadge from '../components/tasks/DifficultyBadge';
import UrgencyBadge from '../components/tasks/UrgencyBadge';
import { getSubjectType } from '../components/subjects/subjectTypes';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import { tasksApi } from '../services/api';
import { formatDisplayDate } from '../utils/date';
import { getErrorMessage } from '../utils/validation';

function DetailSkeleton() {
  return (
    <div className="space-y-3" role="status">
      <span className="sr-only">Cargando tarea…</span>
      <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200" />
      <div className="h-40 animate-pulse rounded-card bg-slate-100" />
    </div>
  );
}

export default function TaskDetail() {
  const { taskId } = useParams();
  const [task, setTask] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const loadTask = useCallback(async () => {
    try {
      const { data } = await tasksApi.detail(taskId);
      setTask(data);
      setStatus('ready');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setStatus(error?.response?.status === 404 ? 'missing' : 'error');
    }
  }, [taskId]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  if (status === 'loading') {
    return (
      <section className="space-y-5">
        <DetailSkeleton />
      </section>
    );
  }

  if (status === 'missing') {
    return (
      <section className="space-y-5">
        <EmptyState
          icon={AlertCircle}
          title="La tarea no existe"
          description="Puede que se haya eliminado o que pertenezca a otra cuenta."
          action={
            <Link
              to="/board"
              className="inline-flex min-h-12 items-center rounded-lg bg-modus-pervinca px-5 text-sm font-semibold text-modus-prusia hover:bg-modus-aciano"
            >
              Volver al tablero
            </Link>
          }
        />
      </section>
    );
  }

  if (status === 'error' || !task) {
    return (
      <section className="space-y-5">
        <Alert tone="error" title="No pudimos cargar la tarea">
          {errorMessage}
        </Alert>
        <Link
          to="/board"
          className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-modus-oceano hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver al tablero
        </Link>
      </section>
    );
  }

  const subjectType = getSubjectType(task.subject?.type);

  return (
    <section className="space-y-5">
      <Link
        to="/board"
        className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-modus-oceano hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver al tablero
      </Link>

      <PageHeader
        eyebrow="Detalle de tarea"
        title={task.title}
        description={`${task.subject?.name} · ${subjectType.label}`}
      />

      <div className="grid items-start gap-5 xl:grid-cols-12">
        <Card className="p-5 xl:col-span-6">
          <h2 className="text-h3 text-modus-prusia">Datos de la tarea</h2>

          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-modus-muted">Asignatura</dt>
              <dd className="font-medium text-modus-text">{task.subject?.name}</dd>
            </div>

            <div className="flex items-center justify-between gap-3">
              <dt className="text-modus-muted">Tipo de materia</dt>
              <dd>
                <Badge tone={subjectType.tone}>{subjectType.label}</Badge>
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-modus-muted">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Fecha límite
              </dt>
              <dd className="font-medium text-modus-text">
                {formatDisplayDate(task.due_date)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3">
              <dt className="text-modus-muted">Urgencia</dt>
              <dd>
                <UrgencyBadge daysLeft={task.days_left} />
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3">
              <dt className="text-modus-muted">Dificultad</dt>
              <dd>
                <DifficultyBadge difficulty={task.difficulty} />
              </dd>
            </div>
          </dl>

          <p className="mt-5 rounded-lg bg-modus-surface p-4 text-sm text-modus-muted">
            Esta tarea ocupa su posición en el tablero según la fecha límite y, en caso de
            empate, la dificultad.
          </p>
        </Card>

        <Card className="p-6 xl:col-span-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-modus-pervinca px-3 py-1 text-caption font-semibold text-modus-prusia">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Calibración Cognitiva con IA
            </span>
            <h2 className="text-h3 text-modus-prusia pt-1">
              ¿No sabes cómo abordar esta entrega?
            </h2>
            <p className="text-sm leading-6 text-modus-muted">
              Analizamos el nombre de <strong>{task.subject?.name}</strong>, su enfoque{' '}
              {subjectType.label.toLowerCase()} y el objetivo de esta tarea para
              diseñarte una estrategia de estudio simple o híbrida paso a paso.
            </p>
          </div>

          <Link
            to={`/method?taskId=${task.id}`}
            state={{ preselectedTask: task }}
            className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-modus-oceano px-5 text-sm font-semibold text-white hover:bg-modus-prusia transition"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Ver método sugerido con IA
          </Link>
        </Card>
      </div>
    </section>
  );
}