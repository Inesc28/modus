import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';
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
      <PageHeader
        eyebrow="Cuenta"
        title="Mi Perfil"
        description="Los datos con los que accedes a tu planificador."
      />

      <Card className="flex items-center gap-4 px-5 py-5">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pill bg-modus-prusia text-lg font-semibold text-modus-pervinca"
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

      <p className="flex items-center gap-2 text-sm text-modus-muted">
        <ShieldCheck className="h-4 w-4 text-modus-success" aria-hidden="true" />
        Tu información académica es privada y solo se muestra en tu cuenta.
      </p>

      <Button variant="secondary" onClick={handleLogout}>
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Cerrar sesión
      </Button>
    </section>
  );
}
