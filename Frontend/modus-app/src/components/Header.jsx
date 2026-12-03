import { Search } from 'lucide-react';

export default function Header({ searchQuery, onSearchChange }) {
  return (
    <header className="sticky top-0 z-30 flex min-h-16 shrink-0 items-center gap-3 border-b border-slate-200/80 bg-white px-4 lg:px-8">
      <div className="flex items-center gap-2 lg:hidden">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-modus-prusia text-lg font-bold text-modus-pervinca">
          M
        </div>
        <span className="text-base font-bold tracking-tight text-modus-prusia">Modus</span>
      </div>

      <div className="relative w-full max-w-xs lg:max-w-sm">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-modus-francia"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar tarea o asignatura..."
          aria-label="Buscar tarea o asignatura"
          className="min-h-12 w-full rounded-lg border border-modus-aciano/70 bg-slate-50/70 pl-10 pr-4 text-sm text-modus-text transition-colors placeholder:text-slate-400 hover:border-modus-francia"
        />
      </div>
    </header>
  );
}
