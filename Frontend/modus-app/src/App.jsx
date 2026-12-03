import { lazy } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import RequireAuth from './components/auth/RequireAuth';
import AppLayout from './components/layout/AppLayout';
import { FullPageLoader } from './components/ui/Spinner';
import { useAuth } from './context/auth';
import { AuthProvider } from './context/AuthProvider';
import Login from './pages/Login';
import Register from './pages/Register';

const Board = lazy(() => import('./pages/Board'));
const SubjectList = lazy(() => import('./pages/Subjects'));
const Schedule = lazy(() => import('./pages/Schedule'));
const Profile = lazy(() => import('./pages/Profile'));
const TaskDetail = lazy(() => import('./pages/TaskDetail'));
const Method = lazy(() => import('./pages/Method'));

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
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/subjects" element={<SubjectList />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/tasks/new" element={<Navigate to="/board?nueva=1" replace />} />
              <Route path="/tasks/:taskId" element={<TaskDetail />} />
              <Route path="/method" element={<Method />} />
            </Route>
          </Route>

          <Route path="/" element={<RootRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
