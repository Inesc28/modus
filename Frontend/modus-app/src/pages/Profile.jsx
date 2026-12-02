import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useAuth } from '../context/auth';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const email = user?.email ?? '';

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-h1 text-modus-prusia">Mi perfil</h1>
        <p className="text-sm text-modus-muted">Datos de tu cuenta.</p>
      </header>

      <Card className="flex items-center gap-4 px-5 py-5">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-modus-prusia text-lg font-semibold text-modus-pervinca"
        >
          {email ? email.charAt(0).toUpperCase() : '?'}
        </span>
        <div className="min-w-0">
          <p className="text-caption uppercase tracking-wider text-modus-muted">Correo</p>
          <p className="mt-1 truncate text-base font-medium text-modus-text">
            {email || 'Sin correo'}
          </p>
        </div>
      </Card>

      <Button variant="secondary" onClick={handleLogout} fullWidth>
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Cerrar sesión
      </Button>
    </section>
  );
}
