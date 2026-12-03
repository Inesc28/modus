import { useState } from 'react';
import { Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AuthShell from '../components/auth/AuthShell';
import PasswordField from '../components/auth/PasswordField';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/auth';
import { getErrorMessage, isValidEmail } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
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
      navigate('/board', { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell mode="login">
      <div className="mt-6">
        <h1 className="text-h1 text-modus-prusia">Accede a tu planificador</h1>
        <p className="mt-1 text-sm text-modus-muted">
          Retoma tus prioridades, tu horario y tus horas libres desde cualquier dispositivo.
        </p>
      </div>

      {formError && (
        <div className="mt-4">
          <Alert tone="error" title="Credenciales inválidas">
            {formError}
          </Alert>
        </div>
      )}

      <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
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

        <Button type="submit" size="lg" fullWidth loading={submitting}>
          {submitting ? 'Verificando tu cuenta…' : 'Iniciar sesión'}
        </Button>
      </form>
    </AuthShell>
  );
}
