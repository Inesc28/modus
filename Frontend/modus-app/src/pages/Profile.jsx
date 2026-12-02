import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Button from '../components/ui/Button';
import { useAuth } from '../context/auth';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-h1 text-modus-prusia">Mi Perfil</h1>
        <p className="text-sm text-modus-muted">Datos de tu cuenta.</p>
      </header>

      <div className="rounded-card border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-caption uppercase tracking-wider text-modus-muted">Correo</p>
        <p className="mt-1 text-base font-medium text-modus-text">{user?.email}</p>
      </div>

      <Button variant="secondary" onClick={handleLogout}>
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Cerrar sesión
      </Button>
    </section>
  );
}
