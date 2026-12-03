import { useState } from 'react';
import Alert from '../ui/Alert';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import { scheduleApi } from '../../services/api';
import { BLOCK_TYPES, WEEK_DAYS } from '../../utils/schedule';
import { getErrorMessage } from '../../utils/validation';

const EMPTY_FORM = {
  title: '',
  day: 0,
  type: 'class',
  start_time: '08:00',
  end_time: '10:00',
  location: '',
};

const DAY_OPTIONS = WEEK_DAYS.map((day) => ({
  value: String(day.value),
  label: day.label,
}));

const TYPE_OPTIONS = BLOCK_TYPES.map((type) => ({
  value: type.value,
  label: type.label,
}));

function initialForm(block) {
  if (!block) return EMPTY_FORM;

  return {
    title: block.title,
    day: block.day,
    type: block.type,
    start_time: block.start_time,
    end_time: block.end_time,
    location: block.location ?? '',
  };
}

export default function BlockFormModal({ block, onClose, onSaved, onDeleted }) {
  const [form, setForm] = useState(() => initialForm(block));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isEditing = Boolean(block);

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
    if (error) setError('');
  };

  const validate = () => {
    if (!form.title.trim()) return 'El nombre del bloque es obligatorio.';
    if (!/^\d{2}:\d{2}$/.test(form.start_time) || !/^\d{2}:\d{2}$/.test(form.end_time)) {
      return 'Usa el formato de 24 horas HH:MM.';
    }
    if (form.end_time <= form.start_time) {
      return 'La hora de fin debe ser posterior a la hora de inicio.';
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError('');

    const payload = {
      title: form.title.trim(),
      day: Number(form.day),
      type: form.type,
      start_time: form.start_time,
      end_time: form.end_time,
      location: form.location.trim() || null,
    };

    try {
      const { data } = isEditing
        ? await scheduleApi.update(block.id, payload)
        : await scheduleApi.create(payload);

      onSaved?.(data, isEditing);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'No pudimos guardar el bloque.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError('');

    try {
      await scheduleApi.remove(block.id);
      onDeleted?.(block);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'No pudimos eliminar el bloque.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => {
        if (!saving && !deleting) onClose();
      }}
      title={isEditing ? 'Editar bloque' : 'Registrar bloque'}
      labelledBy="block-modal-title"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row">
          {isEditing && (
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleting}
              className="sm:flex-1"
            >
              Eliminar
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={saving || deleting}
            className="sm:flex-1"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="block-form"
            loading={saving}
            disabled={deleting}
            className="sm:flex-1"
          >
            Guardar bloque
          </Button>
        </div>
      }
    >
      <form id="block-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        {error && (
          <Alert tone="error" title="Revisa el bloque">
            {error}
          </Alert>
        )}

        <Input
          label="Actividad o asignatura"
          name="title"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          placeholder="Ej. Cálculo I / Pasantía"
          maxLength={120}
          required
          autoComplete="off"
          disabled={saving || deleting}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Día"
            name="day"
            value={String(form.day)}
            onChange={(event) => updateField('day', Number(event.target.value))}
            options={DAY_OPTIONS}
            disabled={saving || deleting}
          />

          <Select
            label="Tipo de bloque"
            name="type"
            value={form.type}
            onChange={(event) => updateField('type', event.target.value)}
            options={TYPE_OPTIONS}
            disabled={saving || deleting}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Hora de inicio"
            name="start_time"
            type="time"
            value={form.start_time}
            onChange={(event) => updateField('start_time', event.target.value)}
            required
            disabled={saving || deleting}
          />

          <Input
            label="Hora de fin"
            name="end_time"
            type="time"
            value={form.end_time}
            onChange={(event) => updateField('end_time', event.target.value)}
            required
            disabled={saving || deleting}
          />
        </div>

        <Input
          label="Lugar o modalidad (opcional)"
          name="location"
          value={form.location}
          onChange={(event) => updateField('location', event.target.value)}
          placeholder="Aula B-204 o Remoto"
          maxLength={120}
          autoComplete="off"
          disabled={saving || deleting}
        />

        <p className="text-sm text-modus-muted">
          Las horas libres se calculan sobre la ventana de 07:00 a 22:00.
        </p>
      </form>
    </Modal>
  );
}
