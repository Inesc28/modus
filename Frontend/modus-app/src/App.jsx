import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import RequireAuth from './components/auth/RequireAuth';
import AppLayout from './components/layout/AppLayout';
import { FullPageLoader } from './components/ui/Spinner';
import { useAuth } from './context/auth';
import { AuthProvider } from './context/AuthProvider';
import Board from './pages/Board';
import Login from './pages/Login';
import NewTask from './pages/NewTask';
import Profile from './pages/Profile';
import Register from './pages/Register';
import Subjects from './pages/Subjects';

function GuestRoute() {
  const { user, loading } = useAuth();

  if (loading) return <FullPageLoader />;
  if (user) return <Navigate to="/board" replace />;

  return <Outlet />;
}

function RootRoute() {
  const { user, loading } = useAuth();

  if (loading) return <FullPageLoader />;

  return <Navigate to={user ? '/board' : '/login'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/board" element={<Board />} />
              <Route path="/tasks/new" element={<NewTask />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>

          <Route path="/" element={<RootRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
