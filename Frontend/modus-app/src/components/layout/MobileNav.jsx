import { BookOpen, Layers, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const items = [
  { to: '/board', label: 'Prioridades', icon: Layers },
  { to: '/subjects', label: 'Asignaturas', icon: BookOpen },
  { to: '/profile', label: 'Perfil', icon: User },
];

export default function MobileNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden"
      aria-label="Navegación principal"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-1 text-caption font-medium transition-colors ${
                  isActive ? 'text-modus-oceano' : 'text-modus-muted'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
