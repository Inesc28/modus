import { useState } from 'react';
import { CalendarDays, Type } from 'lucide-react';
import SubjectSelect from '../subjects/SubjectSelect';
import Alert from '../ui/Alert';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import { tasksApi } from '../../services/api';
import { maskDateInput, parseMaskedDate } from '../../utils/date';
import { getErrorMessage } from '../../utils/validation';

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

export default function TaskFormModal({ open, onClose, onSaved }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    if (!submitting) onClose();
  };

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => {
      if (!previous[name]) return previous;

      const next = { ...previous };
      delete next[name];
      return next;
    });
    setServerError('');
  };

  const validate = () => {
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

    return { errors, isoDate };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const { errors, isoDate } = validate();
    setFieldErrors(errors);
    setServerError('');

    const firstInvalidField = ['title', 'subjectId', 'dueDate'].find(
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

      setForm(INITIAL_FORM);
      setFieldErrors({});
      onSaved?.(data);
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar tarea"
      labelledBy="task-modal-title"
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleClose} disabled={submitting} fullWidth>
            Cancelar
          </Button>
          <Button type="submit" form="task-form" loading={submitting} fullWidth>
            Guardar tarea
          </Button>
        </div>
      }
    >
      <form id="task-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        <p className="text-sm text-modus-muted">
          La tarea entrará al tablero ordenada por fecha límite y dificultad.
        </p>

        {serverError && (
          <Alert tone="error" title="No pudimos guardar la tarea">
            {serverError}
          </Alert>
        )}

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
          disabled={submitting}
        />

        <SubjectSelect
          id="subjectId"
          name="subjectId"
          label="Asignatura"
          value={form.subjectId}
          onChange={(subjectId) => updateField('subjectId', subjectId)}
          error={fieldErrors.subjectId}
          hint="Si no encuentras la materia, créala aquí mismo."
          disabled={submitting}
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
          disabled={submitting}
        />

        <Select
          label="Dificultad"
          id="difficulty"
          name="difficulty"
          value={form.difficulty}
          onChange={(event) => updateField('difficulty', event.target.value)}
          options={DIFFICULTY_OPTIONS}
          required
          disabled={submitting}
        />
      </form>
    </Modal>
  );
}
