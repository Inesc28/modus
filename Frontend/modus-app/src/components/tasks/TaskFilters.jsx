import Card from '../ui/Card';
import Select from '../ui/Select';

const DIFFICULTIES = [
  { value: 'all', label: 'Todas' },
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
];

export default function TaskFilters({
  subjects,
  subjectValue,
  onSubjectChange,
  difficulty,
  onDifficultyChange,
  visibleCount,
  totalCount,
}) {
  const options = [
    { value: 'all', label: 'Todas las asignaturas' },
    ...subjects.map((subject) => ({ value: String(subject.id), label: subject.name })),
  ];

  return (
    <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <span className="block text-sm font-medium text-modus-text">Dificultad</span>
        <div role="group" aria-label="Filtrar por dificultad" className="flex flex-wrap gap-2">
          {DIFFICULTIES.map((option) => {
            const isActive = difficulty === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onDifficultyChange(option.value)}
                className={`min-h-12 rounded-pill border px-4 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-modus-prusia bg-modus-prusia text-white'
                    : 'border-modus-border/70 bg-white text-modus-oceano hover:border-modus-francia hover:bg-modus-pervinca/40'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-64">
        <Select
          label="Asignatura"
          id="subject-filter"
          value={subjectValue}
          onChange={(event) => onSubjectChange(event.target.value)}
          options={options}
        />
        <p className="text-sm text-modus-muted" aria-live="polite">
          Mostrando <span className="font-semibold text-modus-text">{visibleCount}</span> de{' '}
          {totalCount} {totalCount === 1 ? 'tarea' : 'tareas'}
        </p>
      </div>
    </Card>
  );
}
