import Badge from '../ui/Badge';

const DIFFICULTIES = {
  low: { label: 'Baja', tone: 'success' },
  medium: { label: 'Media', tone: 'warning' },
  high: { label: 'Alta', tone: 'danger' },
};

export default function DifficultyBadge({ difficulty }) {
  const config = DIFFICULTIES[difficulty];

  if (!config) return null;

  return (
    <Badge tone={config.tone}>
      <span>Dificultad {config.label.toLowerCase()}</span>
    </Badge>
  );
}
