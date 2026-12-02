import { CheckCircle2, Clock, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const tabBase =
  'flex min-h-12 items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors';

function ModusMark({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${
          light ? 'bg-modus-pervinca text-modus-prusia' : 'bg-modus-prusia text-modus-pervinca'
        }`}
      >
        M
      </div>
      <div className="leading-tight">
        <p className={`text-lg font-bold ${light ? 'text-white' : 'text-modus-prusia'}`}>Modus</p>
        <p className={`text-[10px] font-semibold uppercase tracking-[0.08em] ${
          light ? 'text-modus-aciano' : 'text-modus-oceano'
        }`}>
          Gestor Académico
        </p>
      </div>
    </div>
  );
}

function BrandPanel() {
  return (
    <aside
      className="relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:col-span-5 lg:flex"
      style={{
        background: 'linear-gradient(155deg, #0B2C48 0%, #215185 55%, #4473B9 100%)',
      }}
    >
      <div>
        <ModusMark light />

        <span className="mt-8 inline-flex items-center gap-2 rounded-pill border border-modus-pervinca/40 bg-modus-prusia/40 px-3.5 py-1.5 text-caption font-semibold">
          <span aria-hidden="true" className="h-2 w-2 rounded-pill bg-modus-aciano" />
          Diseñado para universitarios
        </span>

        <h2 className="mt-5 text-display text-white">
          Tu tiempo universitario, inteligente y bajo control.
        </h2>
        <p className="mt-4 text-base text-white/85">
          Organiza tus materias, prioriza tus entregas y descubre cuánto tiempo libre
          real tienes cada semana.
        </p>

        <ul className="mt-8 space-y-4">
          <li className="flex items-start gap-3 rounded-card border border-modus-pervinca/30 bg-modus-prusia/30 p-4">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-modus-aciano" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">Horas libres reales</p>
              <p className="mt-1 text-sm text-white/80">
                Calculadas a partir de tus clases y tu trabajo, sin configuraciones complejas.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 rounded-card border border-modus-pervinca/30 bg-modus-prusia/30 p-4">
            <SlidersHorizontal
              className="mt-0.5 h-5 w-5 shrink-0 text-modus-aciano"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-white">Priorización automática</p>
              <p className="mt-1 text-sm text-white/80">
                Tus tareas ordenadas por fecha límite y dificultad, sin configurar nada.
              </p>
            </div>
          </li>
        </ul>
      </div>

      <div className="flex items-center gap-2 text-caption text-white/75">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        <span>Tus datos académicos se guardan de forma privada.</span>
      </div>
    </aside>
  );
}

function AuthTabs({ mode }) {
  return (
    <nav
      className="grid grid-cols-2 gap-1 rounded-lg border border-modus-pervinca bg-modus-surface p-1"
      aria-label="Acceso a Modus"
    >
      <NavLink
        to="/register"
        className={({ isActive }) =>
          `${tabBase} ${
            isActive
              ? 'bg-white text-modus-prusia shadow-xs'
              : 'text-modus-muted hover:text-modus-prusia'
          }`
        }
        aria-current={mode === 'register' ? 'page' : undefined}
      >
        Crear cuenta
      </NavLink>
      <NavLink
        to="/login"
        className={({ isActive }) =>
          `${tabBase} ${
            isActive
              ? 'bg-white text-modus-prusia shadow-xs'
              : 'text-modus-muted hover:text-modus-prusia'
          }`
        }
        aria-current={mode === 'login' ? 'page' : undefined}
      >
        Iniciar sesión
      </NavLink>
    </nav>
  );
}

export default function AuthShell({ mode, children }) {
  return (
    <main className="min-h-screen bg-modus-surface px-4 py-8 lg:px-8 lg:py-12">
      <div className="mx-auto grid w-full max-w-[1100px] overflow-hidden rounded-card border border-modus-pervinca bg-white shadow-modal lg:grid-cols-12">
        <BrandPanel />

        <section className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="mb-6 lg:hidden">
            <ModusMark />
          </div>

          <AuthTabs mode={mode} />

          {children}

          <p className="mt-6 flex items-center justify-center gap-2 text-caption text-modus-muted">
            <CheckCircle2 className="h-4 w-4 text-modus-success" aria-hidden="true" />
            Cuenta privada · Sin configuraciones complejas
          </p>
        </section>
      </div>
    </main>
  );
}
