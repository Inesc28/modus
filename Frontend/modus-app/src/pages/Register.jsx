import { useState } from 'react';
import { Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AuthShell from '../components/auth/AuthShell';
import PasswordField from '../components/auth/PasswordField';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/auth';
import { getErrorMessage, isValidEmail, passwordStrength } from '../utils/validation';

const STRENGTH_COLORS = {
  1: 'bg-modus-error',
  2: 'bg-modus-warning',
  3: 'bg-modus-oceano',
  4: 'bg-modus-success',
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = passwordStrength(values.password);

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
    } else if (values.password.length < 8) {
      nextErrors.password = 'La contraseña debe tener al menos 8 caracteres.';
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
      await register({ email: values.email.trim(), password: values.password });
      sessionStorage.setItem('modus_welcome', '1');
      navigate('/board', { replace: true, state: { welcome: true } });
    } catch (error) {
      const message = getErrorMessage(error);

      if (error?.response?.status === 409) {
        setErrors((current) => ({ ...current, email: message }));
      }

      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell mode="register">
      <div className="mt-6">
        <h1 className="text-h1 text-modus-prusia">Comienza tu plan semestral</h1>
        <p className="mt-1 text-sm text-modus-muted">
          Crea tu cuenta para guardar tus materias, tareas y horario.
        </p>
      </div>

      {formError && (
        <div className="mt-4">
          <Alert tone="error" title="No pudimos crear tu cuenta">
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
          hint="Debe incluir @ y un dominio, por ejemplo ana@uni.edu."
          disabled={submitting}
        />

        <div>
          <PasswordField
            name="password"
            label="Contraseña"
            hint="Mínimo 8 caracteres."
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            disabled={submitting}
          />

          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={`h-1.5 rounded-pill ${
                    strength.level >= segment
                      ? STRENGTH_COLORS[strength.level]
                      : 'bg-modus-pervinca'
                  }`}
                />
              ))}
            </div>
            <span className={`text-caption font-semibold ${strength.tone}`}>
              {strength.label}
            </span>
          </div>
        </div>

        <Button type="submit" size="lg" fullWidth loading={submitting}>
          {submitting ? 'Creando tu cuenta…' : 'Crear mi cuenta'}
        </Button>
      </form>
    </AuthShell>
  );
}
