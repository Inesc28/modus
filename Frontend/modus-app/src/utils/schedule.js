export const WEEK_DAYS = [
  { value: 0, short: 'Lun', label: 'Lunes' },
  { value: 1, short: 'Mar', label: 'Martes' },
  { value: 2, short: 'Mié', label: 'Miércoles' },
  { value: 3, short: 'Jue', label: 'Jueves' },
  { value: 4, short: 'Vie', label: 'Viernes' },
  { value: 5, short: 'Sáb', label: 'Sábado' },
  { value: 6, short: 'Dom', label: 'Domingo' },
];

export const BLOCK_TYPES = [
  { value: 'class', label: 'Clase', tone: 'bg-modus-prusia text-white hover:bg-modus-oceano' },
  { value: 'work', label: 'Trabajo', tone: 'bg-modus-oceano text-white hover:bg-modus-prusia' },
  {
    value: 'other',
    label: 'Otro',
    tone: 'bg-modus-pervinca text-modus-prusia hover:bg-modus-aciano',
  },
];

export function getBlockType(value) {
  return BLOCK_TYPES.find((type) => type.value === value) ?? BLOCK_TYPES[2];
}

export function getWeekDay(value) {
  return WEEK_DAYS.find((day) => day.value === Number(value)) ?? WEEK_DAYS[0];
}

export function timeToMinutes(value) {
  const [hours, minutes] = String(value).split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function formatDuration(block) {
  const minutes = timeToMinutes(block.end_time) - timeToMinutes(block.start_time);

  if (minutes <= 0) return '';

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (!hours) return `${rest} min`;
  if (!rest) return `${hours} h`;
  return `${hours} h ${rest} min`;
}
