import { AlertTriangle, CalendarClock } from 'lucide-react';
import Badge from '../ui/Badge';

function urgencyOf(daysLeft) {
  if (daysLeft < 0) {
    return {
      tone: 'danger',
      icon: AlertTriangle,
      label:
        daysLeft === -1 ? 'Atrasada 1 día' : `Atrasada ${Math.abs(daysLeft)} días`,
    };
  }

  if (daysLeft === 0) {
    return { tone: 'warning', icon: AlertTriangle, label: 'Vence hoy' };
  }

  if (daysLeft === 1) {
    return { tone: 'warning', icon: CalendarClock, label: 'Vence mañana' };
  }

  if (daysLeft <= 3) {
    return { tone: 'info', icon: CalendarClock, label: `Vence en ${daysLeft} días` };
  }

  return { tone: 'neutral', icon: CalendarClock, label: `Vence en ${daysLeft} días` };
}

export default function UrgencyBadge({ daysLeft }) {
  if (typeof daysLeft !== 'number') return null;

  const { tone, icon: Icon, label } = urgencyOf(daysLeft);

  return (
    <Badge tone={tone}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </Badge>
  );
}
