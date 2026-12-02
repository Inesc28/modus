import Select from '../ui/Select';

export default function TaskFilters({
  subjects,
  value,
  onChange,
  visibleCount,
  totalCount,
}) {
  const options = [
    { value: 'all', label: 'Todas las asignaturas' },
    ...subjects.map((subject) => ({ value: String(subject.id), label: subject.name })),
  ];

  return (
    <div className="flex flex-col gap-3 rounded-card border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-end sm:justify-between">
      <div className="w-full sm:max-w-xs">
        <Select
          label="Filtrar por asignatura"
          id="subject-filter"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          options={options}
        />
      </div>

      <p className="text-sm text-modus-muted" aria-live="polite">
        Mostrando <span className="font-semibold text-modus-text">{visibleCount}</span> de{' '}
        {totalCount} {totalCount === 1 ? 'tarea' : 'tareas'}
      </p>
    </div>
  );
}
