import { Link } from 'react-router-dom';

export default function Login() {
  return (
    <main className="grid min-h-screen place-items-center bg-modus-surface px-4 py-10">
      <div className="w-full max-w-md rounded-card border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-caption font-semibold uppercase tracking-wider text-modus-francia">Modus</p>
        <h1 className="mt-2 text-h1 text-modus-prusia">Iniciar sesión</h1>
        <p className="mt-2 text-sm text-modus-muted">
          Pantalla en construcción: aquí irá el formulario de acceso.
        </p>
        <Link
          to="/register"
          className="mt-6 inline-flex min-h-12 items-center text-sm font-semibold text-modus-oceano underline-offset-4 hover:underline"
        >
          Crear una cuenta
        </Link>
      </div>
    </main>
  );
}
