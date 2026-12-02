import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, BookOpen, CalendarDays, Type } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { subjectsApi, tasksApi } from '../services/api';
import { maskDateInput, parseMaskedDate } from '../utils/date';
import { getErrorMessage } from '../utils/validation';

const DIFFICULTY_OPTIONS = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
];

const INITIAL_FORM = {
  title: '',
  subjectId: '',
  dueDate: '',
  difficulty: 'medium',
};

export default function NewTask() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [subjects, setSubjects] = useState([]);
  const [subjectsStatus, setSubjectsStatus] = useState('loading');
  const [subjectsError, setSubjectsError] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadSubjects = useCallback(async () => {
    try {
      const { data } = await subjectsApi.list();
      setSubjects(data);
      setSubjectsStatus('ready');
    } catch (error) {
      setSubjects([]);
      setSubjectsStatus('error');
      setSubjectsError(getErrorMessage(error, 'No pudimos cargar tus asignaturas.'));
    }
  }, []);

  const handleRetrySubjects = () => {
    setSubjectsStatus('loading');
    setSubjectsError('');
    loadSubjects();
  };

  useEffect(() => {
    // La carga inicial solo actualiza estado cuando llega la respuesta HTTP.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSubjects();
  }, [loadSubjects]);

  function updateField(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => {
      if (!previous[name]) return previous;

      const next = { ...previous };
      delete next[name];
      return next;
    });
    setServerError('');
  }

  function validate() {
    const errors = {};
    const isoDate = parseMaskedDate(form.dueDate);

    if (!form.title.trim()) {
      errors.title = 'El título de la tarea es obligatorio.';
    }

    if (!form.subjectId) {
      errors.subjectId = 'Selecciona una asignatura.';
    }

    if (!form.dueDate.trim()) {
      errors.dueDate = 'La fecha límite es obligatoria.';
    } else if (!isoDate) {
      errors.dueDate = 'Usa una fecha válida en formato DD/MM/AAAA.';
    }

    if (!form.difficulty) {
      errors.difficulty = 'Selecciona la dificultad.';
    }

    return { errors, isoDate };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) return;

    const { errors, isoDate } = validate();
    setFieldErrors(errors);
    setServerError('');

    const firstInvalidField = ['title', 'subjectId', 'dueDate', 'difficulty'].find(
      (field) => errors[field],
    );

    if (firstInvalidField) {
      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await tasksApi.create({
        title: form.title.trim(),
        subject_id: Number(form.subjectId),
        due_date: isoDate,
        difficulty: form.difficulty,
      });

      navigate('/board', { state: { savedTask: data.title } });
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const subjectsUnavailable = subjectsStatus !== 'ready' || subjects.length === 0;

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
          Completa los datos para que la tarea entre al tablero con su prioridad.
        </p>
      </header>

      <Card className="max-w-2xl p-5 sm:p-6">
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <Input
            label="Título de la tarea"
            id="title"
            name="title"
            value={form.title}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="Ej. Taller 3 de Cálculo"
            maxLength={120}
            required
            autoComplete="off"
            icon={Type}
            error={fieldErrors.title}
          />

          {/* El selector compartido de asignaturas llega con la sesión S3. */}
          <Select
            label="Asignatura"
            id="subjectId"
            name="subjectId"
            value={form.subjectId}
            onChange={(event) => updateField('subjectId', event.target.value)}
            options={subjects.map((subject) => ({
              value: String(subject.id),
              label: subject.name,
            }))}
            placeholder={
              subjectsStatus === 'loading'
                ? 'Cargando asignaturas…'
                : 'Selecciona una asignatura'
            }
            disabled={subjectsStatus === 'loading' || subjects.length === 0}
            required
            error={fieldErrors.subjectId}
            hint={
              subjectsStatus === 'ready' && subjects.length > 0
                ? 'Si no encuentras la materia, créala en Mis asignaturas.'
                : undefined
            }
          />

          {subjectsStatus === 'error' && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-modus-error sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {subjectsError}
              </span>
              <Button variant="secondary" onClick={handleRetrySubjects}>
                Reintentar
              </Button>
            </div>
          )}

          {subjectsStatus === 'ready' && subjects.length === 0 && (
            <div className="rounded-lg border border-modus-aciano/60 bg-modus-pervinca/30 p-4">
              <p className="flex items-start gap-2 text-sm text-modus-text">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-modus-oceano" aria-hidden="true" />
                Necesitas al menos una asignatura para registrar tareas.
              </p>
              <Link
                to="/subjects"
                className="mt-1 inline-flex min-h-12 items-center text-sm font-semibold text-modus-oceano hover:underline"
              >
                Ir a Mis asignaturas
              </Link>
            </div>
          )}

          <Input
            label="Fecha límite"
            id="dueDate"
            name="dueDate"
            value={form.dueDate}
            onChange={(event) => updateField('dueDate', maskDateInput(event.target.value))}
            placeholder="DD/MM/AAAA"
            inputMode="numeric"
            autoComplete="off"
            maxLength={10}
            required
            icon={CalendarDays}
            hint="Formato DD/MM/AAAA."
            error={fieldErrors.dueDate}
          />

          <Select
            label="Dificultad"
            id="difficulty"
            name="difficulty"
            value={form.difficulty}
            onChange={(event) => updateField('difficulty', event.target.value)}
            options={DIFFICULTY_OPTIONS}
            required
            error={fieldErrors.difficulty}
          />

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-modus-error"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={submitting}
            disabled={subjectsUnavailable}
          >
            Guardar tarea
          </Button>

          {subjectsUnavailable && subjectsStatus !== 'loading' && (
            <p className="text-center text-sm text-modus-muted">
              El formulario se habilita cuando tengas una asignatura disponible.
            </p>
          )}
        </form>
      </Card>
    </section>
  );
}
