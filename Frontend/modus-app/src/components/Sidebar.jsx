import {
  Layers,
  Calendar,
  BookOpen,
  Timer,
  BarChart2,
  LogOut,
} from 'lucide-react';

const navItems = [
  { id: 'prioridades', label: 'Tablero de Prioridades', icon: Layers },
  { id: 'horario', label: 'Horario Semanal', icon: Calendar },
  { id: 'asignaturas', label: 'Mis Asignaturas', icon: BookOpen },
  { id: 'estudio', label: 'Espacio de Estudio', icon: Timer },
  { id: 'progreso', label: 'Mi Progreso', icon: BarChart2 },
];

export default function Sidebar({ activeTab, onSelectTab }) {
  return (
    <aside className="w-64 shrink-0 bg-modus-prusia text-white flex flex-col justify-between min-h-screen select-none">
      <div>
        <div className="px-6 py-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-modus-pervinca text-modus-prusia font-bold text-lg flex items-center justify-center shadow-xs">
            M
          </div>
          <div className="leading-tight">
            <span className="block font-bold text-lg tracking-tight text-white">
              Modus
            </span>
            <span className="block text-[10px] font-semibold tracking-wider text-modus-aciano uppercase">
              Gestor Académico
            </span>
          </div>
        </div>

        <div className="px-3 mt-2">
          <p className="px-3 mb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Planificador Semestral
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-modus-francia text-white shadow-xs'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-3 mt-8">
          <p className="px-3 mb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Accesos Cognitivos
          </p>
          <div className="space-y-1">
            <button
              onClick={() => onSelectTab('metodo')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white transition cursor-pointer"
            >
              <span>Método Sugerido</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-modus-pervinca text-modus-prusia">
                HU-08
              </span>
            </button>

            <button
              type="button"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Cerrar sesión (V-02)</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}