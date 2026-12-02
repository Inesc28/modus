import { Link } from 'react-router-dom';

export default function Register() {
  return (
    <main className="grid min-h-screen place-items-center bg-modus-surface px-4 py-10">
      <div className="w-full max-w-md rounded-card border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-caption font-semibold uppercase tracking-wider text-modus-francia">Modus</p>
        <h1 className="mt-2 text-h1 text-modus-prusia">Crear cuenta</h1>
        <p className="mt-2 text-sm text-modus-muted">
          Pantalla en construcción: aquí irá el formulario de registro.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-flex min-h-12 items-center text-sm font-semibold text-modus-oceano underline-offset-4 hover:underline"
        >
          Ya tengo cuenta
        </Link>
      </div>
    </main>
  );
}
