import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import Button from '../ui/Button';
import Select from '../ui/Select';
import { subjectsApi } from '../../services/api';
import { getErrorMessage } from '../../utils/validation';
import SubjectCreateModal from './SubjectCreateModal';
import { getSubjectType } from './subjectTypes';

/**
 * Selector reutilizable de asignaturas con alta rápida.
 *
 * Firma para consumidores (por ejemplo el formulario de tareas):
 *   <SubjectSelect
 *     id="subject_id"
 *     name="subject_id"
 *     label="Asignatura"
 *     value={subjectId}            // string, '' cuando no hay selección
 *     onChange={(id) => ...}       // recibe el id como string
 *     error={errors.subject_id}
 *     hint="..."
 *     placeholder="Selecciona una asignatura"
 *     disabled={false}
 *     allowCreate
 *     onCreated={(subject) => ...} // opcional, tras crear
 *   />
 */
export default function SubjectSelect({
  id = 'subject_id',
  name,
  label = 'Asignatura',
  value = '',
  onChange,
  error,
  hint,
  placeholder = 'Selecciona una asignatura',
  disabled = false,
  allowCreate = true,
  onCreated,
}) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(
    () =>
      subjectsApi
        .list()
        .then(({ data }) => {
          setSubjects(Array.isArray(data) ? data : []);
          setLoadError('');
        })
        .catch((requestError) => {
          setSubjects([]);
          setLoadError(getErrorMessage(requestError, 'No se pudieron cargar tus asignaturas.'));
        })
        .finally(() => {
          setLoading(false);
        }),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  const reload = () => {
    setLoading(true);
    setLoadError('');
    load();
  };

  const handleCreated = (subject) => {
    setSubjects((current) =>
      [...current.filter((item) => item.id !== subject.id), subject].sort((a, b) =>
        a.name.localeCompare(b.name, 'es'),
      ),
    );
    setModalOpen(false);
    onChange?.(String(subject.id));
    onCreated?.(subject);
  };

  const isEmpty = !loading && !loadError && subjects.length === 0;
  const fieldHint =
    loadError || (isEmpty ? 'Aún no tienes asignaturas. Crea la primera.' : hint);

  return (
    <div className="space-y-2">
      <Select
        id={id}
        name={name ?? id}
        label={label}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        options={subjects.map((subject) => ({
          value: String(subject.id),
          label: `${subject.name} · ${getSubjectType(subject.type).label}`,
        }))}
        placeholder={loading ? 'Cargando asignaturas…' : placeholder}
        disabled={disabled || loading || Boolean(loadError)}
        aria-busy={loading}
        error={error}
        hint={fieldHint}
      />

      <div className="flex flex-wrap items-center gap-2">
        {allowCreate && (
          <Button variant="ghost" onClick={() => setModalOpen(true)} disabled={disabled}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nueva asignatura
          </Button>
        )}

        {loadError && (
          <Button variant="ghost" onClick={reload} disabled={loading}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </Button>
        )}
      </div>

      {allowCreate && modalOpen && (
        <SubjectCreateModal
          onClose={() => setModalOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}
