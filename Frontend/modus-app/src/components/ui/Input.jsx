export default function Input({
  label,
  id,
  name,
  error,
  hint,
  icon: Icon,
  className = '',
  ...props
}) {
  const inputId = id ?? name;
  const descriptionId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-modus-text">
          {label}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-modus-muted"
            aria-hidden="true"
          />
        )}
        <input
          id={inputId}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionId}
          className={`min-h-12 w-full rounded-lg border bg-white px-3.5 text-base text-modus-text transition-colors placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${Icon ? 'pl-10' : ''} ${
            error
              ? 'border-modus-error'
              : 'border-modus-border/70 hover:border-modus-francia'
          } ${className}`}
          {...props}
        />
      </div>

      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-sm text-modus-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-sm text-modus-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
