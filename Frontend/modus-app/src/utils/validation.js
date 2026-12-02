const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value).trim());
}

export function getErrorMessage(error, fallback = 'No se pudo conectar con el servidor.') {
  if (!error?.response) return fallback;

  const { detail } = error.response.data ?? {};

  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return String(detail[0]?.msg ?? fallback).replace(/^Value error, /, '');
  }

  return fallback;
}

export function passwordStrength(password) {
  if (!password) {
    return { level: 0, label: 'Mínimo 8 caracteres', tone: 'text-modus-muted' };
  }
  if (password.length < 8) {
    return { level: 1, label: 'Muy corta', tone: 'text-modus-error' };
  }

  const hasUpper = /[A-ZÁÉÍÓÚÑ]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  let score = 2;
  if (hasUpper && hasNumber) score += 1;
  if (hasSymbol && password.length >= 10) score += 1;

  if (score === 2) return { level: 2, label: 'Media', tone: 'text-modus-warning' };
  if (score === 3) return { level: 3, label: 'Buena', tone: 'text-modus-oceano' };
  return { level: 4, label: 'Fuerte', tone: 'text-modus-success' };
}
