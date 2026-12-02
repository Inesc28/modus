import { MapPin } from 'lucide-react';
import { formatDuration, getBlockType } from '../../utils/schedule';

export default function BlockCard({ block, onSelect }) {
  const type = getBlockType(block.type);

  return (
    <button
      type="button"
      onClick={() => onSelect(block)}
      className={`min-h-12 w-full rounded-lg p-3 text-left shadow-xs transition-colors ${type.tone}`}
    >
      <span className="flex items-center justify-between gap-2 text-caption font-semibold">
        <span>{type.label}</span>
        <span className="shrink-0 opacity-90">{formatDuration(block)}</span>
      </span>

      <span className="mt-0.5 block text-caption font-semibold tabular-nums opacity-90">
        {block.start_time}–{block.end_time}
      </span>

      <span className="mt-1 block break-words text-sm font-semibold leading-tight" title={block.title}>
        {block.title}
      </span>

      <span className="mt-1 flex items-center justify-between gap-2 text-caption opacity-90">
        <span className="inline-flex min-w-0 items-center gap-1">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate" title={block.location || 'Sin lugar'}>
            {block.location || 'Sin lugar'}
          </span>
        </span>
      </span>
    </button>
  );
}
