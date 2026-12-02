import { useState } from 'react';
import { Mail } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell';
import PasswordField from '../components/auth/PasswordField';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/auth';
import { getErrorMessage, isValidEmail } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setFormError('');
  };

  const validate = () => {
    const nextErrors = {};

    if (!values.email.trim()) {
      nextErrors.email = 'El correo es obligatorio.';
    } else if (!isValidEmail(values.email)) {
      nextErrors.email = 'El correo no es válido.';
    }

    if (!values.password) {
      nextErrors.password = 'La contraseña es obligatoria.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await login({ email: values.email.trim(), password: values.password });
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Iniciar sesión"
      subtitle="Entra para ver tus tareas ordenadas por prioridad."
      footerText="¿Aún no tienes cuenta?"
      footerLinkLabel="Crear una cuenta"
      footerLinkTo="/register"
    >
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-modus-error/30 bg-red-50 px-3.5 py-3 text-sm text-modus-error"
          >
            {formError}
          </p>
        )}

        <Input
          label="Correo electrónico"
          name="email"
          type="email"
          icon={Mail}
          inputMode="email"
          autoComplete="email"
          placeholder="ana@uni.edu"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          disabled={submitting}
        />

        <PasswordField
          name="password"
          label="Contraseña"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          disabled={submitting}
        />

        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? 'Entrando…' : 'Iniciar sesión'}
        </Button>
      </form>
    </AuthShell>
  );
}
