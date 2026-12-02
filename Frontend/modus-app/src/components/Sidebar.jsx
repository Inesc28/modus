import { BarChart2, BookOpen, Calendar, Layers, LogOut, Sparkles, Timer } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth';

const plannerItems = [
  { to: '/board', label: 'Tablero de Prioridades', icon: Layers },
  { to: '/horario', label: 'Horario Semanal', icon: Calendar, soon: true },
  { to: '/subjects', label: 'Mis Asignaturas', icon: BookOpen },
  { to: '/estudio', label: 'Espacio de Estudio', icon: Timer, soon: true },
  { to: '/progreso', label: 'Mi Progreso', icon: BarChart2, soon: true },
];

function itemClassName(isActive) {
  return `flex w-full min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-modus-francia text-white shadow-xs'
      : 'text-slate-300 hover:bg-white/5 hover:text-white'
  }`;
}

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="hidden w-60 shrink-0 flex-col justify-between bg-modus-prusia text-white select-none lg:sticky lg:top-0 lg:flex lg:h-screen">
      <div>
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-modus-pervinca text-lg font-bold text-modus-prusia shadow-xs">
            M
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-white">Modus</span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-modus-aciano">
              Gestor Académico
            </span>
          </div>
        </div>

        <div className="mt-2 px-3">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Planificador Semestral
          </p>
          <nav className="space-y-1" aria-label="Planificador semestral">
            {plannerItems.map(({ to, label, icon: Icon, soon }) =>
              soon ? (
                <span
                  key={to}
                  aria-disabled="true"
                  className="flex min-h-12 w-full cursor-not-allowed items-center justify-between gap-3 rounded-lg px-3 text-sm font-medium text-slate-500"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {label}
                  </span>
                  <span className="rounded-pill bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    Pronto
                  </span>
                </span>
              ) : (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => itemClassName(isActive)}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ),
            )}
          </nav>
        </div>

        <div className="mt-8 px-3">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Accesos Cognitivos
          </p>
          <div className="space-y-1">
            <span
              aria-disabled="true"
              className="flex min-h-12 w-full cursor-not-allowed items-center justify-between gap-3 rounded-lg px-3 text-sm font-medium text-slate-500"
            >
              <span className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                Método Sugerido
              </span>
              <span className="rounded-pill bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                Pronto
              </span>
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>

      <p className="px-6 py-6 text-[10px] uppercase tracking-wider text-slate-500">
        Modus · MVP académico
      </p>
    </aside>
  );
}
