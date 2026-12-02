import { Search } from 'lucide-react';

export default function Header({ searchQuery, onSearchChange }) {
  return (
    <header className="h-18 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between shrink-0">
      <div className="relative w-full max-w-xs">
        <Search className="w-4 h-4 text-modus-francia absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar tarea, código (ej. INF-302)..."
          className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50/70 border border-modus-aciano/70 rounded-lg text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-modus-francia/30 focus:border-modus-francia transition"
        />
      </div>
    </header>
  );
}