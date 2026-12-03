import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/auth';
import { FullPageLoader } from '../ui/Spinner';

export default function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  return <Outlet />;
}
