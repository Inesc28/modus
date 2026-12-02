import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CalendarDays, Type } from 'lucide-react';
import SubjectSelect from '../components/subjects/SubjectSelect';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { tasksApi } from '../services/api';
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
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

          <SubjectSelect
            id="subjectId"
            name="subjectId"
            label="Asignatura"
            value={form.subjectId}
            onChange={(subjectId) => updateField('subjectId', subjectId)}
            error={fieldErrors.subjectId}
            hint="Si no encuentras la materia, créala aquí mismo."
          />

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

          <Button type="submit" size="lg" fullWidth loading={submitting}>
            Guardar tarea
          </Button>
        </form>
      </Card>
    </section>
  );
}
