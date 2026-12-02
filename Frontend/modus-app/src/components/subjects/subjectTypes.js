export const SUBJECT_TYPES = [
  { value: 'theoretical', label: 'Teórica', tone: 'info' },
  { value: 'practical', label: 'Práctica', tone: 'success' },
  { value: 'numerical', label: 'Numérica', tone: 'warning' },
];

const TYPES_BY_VALUE = new Map(SUBJECT_TYPES.map((type) => [type.value, type]));

export function getSubjectType(value) {
  return TYPES_BY_VALUE.get(value) ?? { value, label: value, tone: 'neutral' };
}
