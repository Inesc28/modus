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
