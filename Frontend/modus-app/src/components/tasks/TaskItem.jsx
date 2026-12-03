import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getSubjectType } from '../subjects/subjectTypes';
import { formatDisplayDate } from '../../utils/date';
import DifficultyBadge from './DifficultyBadge';
import UrgencyBadge from './UrgencyBadge';

export default function TaskItem({ task, position }) {
  const subjectType = getSubjectType(task.subject?.type);

  return (
    <li className="rounded-card border border-modus-pervinca bg-white p-4 shadow-card transition-colors hover:border-modus-francia sm:p-5">
      <div className="flex items-start gap-3 sm:gap-4">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-modus-prusia text-sm font-bold text-white"
        >
          {position}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <h2 className="min-w-0 break-words text-h3 text-modus-prusia">{task.title}</h2>
            <div className="flex flex-wrap gap-1.5">
              <UrgencyBadge daysLeft={task.days_left} />
              <DifficultyBadge difficulty={task.difficulty} />
            </div>
          </div>

          <p className="mt-1 text-sm text-modus-muted">
            <span className="font-medium text-modus-oceano">{task.subject?.name}</span>
            {' · '}
            {subjectType.label} · Vence el {formatDisplayDate(task.due_date)}
          </p>

          <div className="mt-3 border-t border-slate-100 pt-2">
            <Link
              to={`/tasks/${task.id}`}
              className="inline-flex min-h-12 items-center gap-1 text-sm font-semibold text-modus-oceano hover:underline"
            >
              Ver detalle y método sugerido
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}
