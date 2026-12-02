import { formatDisplayDate } from '../../utils/date';
import DifficultyBadge from './DifficultyBadge';
import UrgencyBadge from './UrgencyBadge';

export default function TaskItem({ task, position }) {
  return (
    <li className="flex gap-3 rounded-card border border-slate-200 bg-white p-4 shadow-sm sm:gap-4 sm:p-5">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-modus-pervinca text-sm font-semibold text-modus-prusia"
      >
        {position}
      </span>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <h2 className="min-w-0 break-words text-h3 text-modus-prusia">{task.title}</h2>
          <div className="flex flex-wrap gap-1.5">
            <UrgencyBadge daysLeft={task.days_left} />
            <DifficultyBadge difficulty={task.difficulty} />
          </div>
        </div>

        <p className="text-sm text-modus-muted">
          <span className="font-medium text-modus-oceano">{task.subject?.name}</span>
          {' · '}
          Vence el {formatDisplayDate(task.due_date)}
        </p>
      </div>
    </li>
  );
}
