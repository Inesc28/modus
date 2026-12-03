import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Layers, RefreshCw, Sparkles } from 'lucide-react';
import MethodCard from '../components/tasks/MethodCard';
import UrgencyBadge from '../components/tasks/UrgencyBadge';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import { aiApi, tasksApi } from '../services/api';
import { formatDisplayDate } from '../utils/date';
import { getFallbackMethod } from '../utils/studyMethods';
import { getErrorMessage } from '../utils/validation';

const STORAGE_KEY = 'modus_ai_methods_cache';

function readStoredMethods() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredMethod(taskId, methodData) {
  try {
    const current = readStoredMethods();
    current[String(taskId)] = methodData;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignorar errores de cuota de almacenamiento si ocurren
  }
}

export default function Method() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [method, setMethod] = useState(null);
  const [isCached, setIsCached] = useState(false);
  const [status, setStatus] = useState('loading');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const selectedTask = tasks.find((t) => String(t.id) === String(selectedTaskId)) ?? null;

  const fetchRecommendation = useCallback(async (targetTask, forceRefresh = false) => {
    if (!targetTask) return;

    const cacheKey = String(targetTask.id);
    const storedMethods = readStoredMethods();

    // Si ya existe en localStorage y no se pidió recalibrar, no gastamos tokens
    if (!forceRefresh && storedMethods[cacheKey]) {
      setMethod(storedMethods[cacheKey]);
      setIsCached(true);
      return;
    }

    setIsGeneratingAI(true);
    setIsCached(false);
    try {
      const { data } = await aiApi.recommendMethod({
        subject_name: targetTask.subject?.name ?? 'General',
        subject_type: targetTask.subject?.type ?? 'theoretical',
        task_title: targetTask.title,
      });
      // Solo guardamos en localStorage si la respuesta vino realmente de Gemini
      saveStoredMethod(cacheKey, data);
      setMethod(data);
    } catch {
      // Si falla, mostramos el respaldo pero NO lo guardamos en caché
      const fallback = getFallbackMethod(targetTask.subject?.type);
      setMethod(fallback);
    } finally {
      setIsGeneratingAI(false);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setStatus('loading');
    try {
      const { data } = await tasksApi.prioritized();
      let taskList = data ?? [];

      const preselected = location.state?.preselectedTask;
      if (preselected && !taskList.some((t) => String(t.id) === String(preselected.id))) {
        taskList = [preselected, ...taskList];
      }

      setTasks(taskList);

      const queryTaskId = searchParams.get('taskId');
      const initialTask =
        taskList.find((t) => String(t.id) === String(queryTaskId)) ?? taskList[0] ?? null;

      setSelectedTaskId(initialTask ? initialTask.id : null);
      setStatus('ready');

      if (initialTask) {
        await fetchRecommendation(initialTask, false);
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setStatus('error');
    }
  }, [fetchRecommendation, location.state, searchParams]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleSelectTask = async (newTaskId) => {
    setSelectedTaskId(newTaskId);
    setSearchParams({ taskId: newTaskId }, { replace: true });

    const nextTask = tasks.find((t) => String(t.id) === String(newTaskId));
    if (nextTask) {
      await fetchRecommendation(nextTask, false);
    }
  };

  return (
    <section className="space-y-5">
      <PageHeader
        eyebrow="Accesos cognitivos"
        title="Método Sugerido"
        description="Selecciona cualquiera de tus tareas para generar con IA una técnica simple o híbrida según la materia."
      />

      {status === 'loading' && (
        <div className="h-48 animate-pulse rounded-card bg-slate-100" role="status">
          <span className="sr-only">Cargando método sugerido…</span>
        </div>
      )}

      {status === 'error' && (
        <Alert tone="error" title="No pudimos cargar las tareas">
          {errorMessage}
        </Alert>
      )}

      {status === 'ready' && tasks.length === 0 && (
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

      {status === 'ready' && selectedTask && (
        <>
          <Card className="p-5 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <label
                htmlFor="task-selector"
                className="text-caption font-semibold uppercase tracking-[0.08em] text-modus-francia"
              >
                Tarea a analizar ({tasks.length} disponibles)
              </label>

              {String(selectedTask.id) === String(tasks[0]?.id) && (
                <span className="inline-flex w-fit items-center gap-1 rounded-pill bg-modus-pervinca/60 px-2.5 py-0.5 text-caption font-semibold text-modus-prusia">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Mayor prioridad actual
                </span>
              )}
            </div>

            <select
              id="task-selector"
              value={selectedTask.id}
              onChange={(e) => handleSelectTask(e.target.value)}
              disabled={isGeneratingAI}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-modus-prusia focus:border-modus-francia focus:outline-none focus:ring-2 focus:ring-modus-francia/30 disabled:opacity-60"
            >
              {tasks.map((item, idx) => {
                const alreadyGenerated = Boolean(readStoredMethods()[String(item.id)]);
                return (
                  <option key={item.id} value={item.id}>
                    {idx === 0 ? '★ ' : ''}
                    {item.title} — {item.subject?.name} (vence {formatDisplayDate(item.due_date)})
                    {alreadyGenerated ? ' ✓' : ''}
                  </option>
                );
              })}
            </select>

            <div className="pt-1 flex flex-wrap items-start justify-between gap-3 border-t border-slate-100">
              <div>
                <h2 className="text-h2 text-modus-prusia">{selectedTask.title}</h2>
                <p className="mt-1 text-sm text-modus-muted">
                  {selectedTask.subject?.name} · vence el {formatDisplayDate(selectedTask.due_date)}
                </p>
              </div>
              <UrgencyBadge daysLeft={selectedTask.days_left} />
            </div>

            <Link
              to={`/tasks/${selectedTask.id}`}
              className="inline-flex min-h-10 items-center text-sm font-semibold text-modus-oceano hover:underline"
            >
              Ver el detalle completo de la tarea
            </Link>
          </Card>

          <div className="max-w-3xl">
            {isGeneratingAI || !method ? (
              <div className="h-64 animate-pulse rounded-card bg-slate-100 p-6 flex items-center justify-center text-sm text-modus-muted">
                Analizando "{selectedTask.subject?.name}" y calibrando método cognitivo…
              </div>
            ) : (
              <MethodCard method={method} subject={selectedTask.subject} />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button
              variant="ghost"
              disabled={isGeneratingAI}
              onClick={() => fetchRecommendation(selectedTask, true)}
            >
              <RefreshCw
                className={`h-4 w-4 ${isGeneratingAI ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Recalibrar recomendación
            </Button>

            {isCached && !isGeneratingAI && (
              <span className="text-xs text-modus-muted">
                Recomendación guardada · Pulsa «Recalibrar» si deseas generar una nueva con IA.
              </span>
            )}
          </div>
        </>
      )}
    </section>
  );
}