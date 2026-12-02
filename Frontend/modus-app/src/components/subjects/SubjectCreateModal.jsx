import { useCallback, useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import { subjectsApi } from '../../services/api';
import { getErrorMessage } from '../../utils/validation';
import { SUBJECT_TYPES } from './subjectTypes';

const EMPTY_FORM = { name: '', type: 'theoretical' };

export default function SubjectCreateModal({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleClose = useCallback(() => {
    if (!saving) onClose();
  }, [saving, onClose]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const name = form.name.trim().replace(/\s+/g, ' ');

    if (name.length < 2 || name.length > 80) {
      setError('El nombre debe tener entre 2 y 80 caracteres.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const { data } = await subjectsApi.create({ name, type: form.type });
      onCreated?.(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'No se pudo crear la asignatura.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={handleClose}
      title="Nueva asignatura"
      labelledBy="subject-create-title"
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleClose} disabled={saving} fullWidth>
            Cancelar
          </Button>
          <Button type="submit" form="subject-create-form" loading={saving} fullWidth>
            Guardar
          </Button>
        </div>
      }
    >
      <form
        id="subject-create-form"
        className="space-y-4"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          label="Nombre"
          name="name"
          value={form.name}
          onChange={handleChange}
          autoFocus
          maxLength={80}
          placeholder="Cálculo I"
          hint="Entre 2 y 80 caracteres."
          error={error || undefined}
          disabled={saving}
        />

        <Select
          label="Tipo"
          name="type"
          value={form.type}
          onChange={handleChange}
          options={SUBJECT_TYPES.map(({ value, label }) => ({ value, label }))}
          disabled={saving}
        />
      </form>
    </Modal>
  );
}
