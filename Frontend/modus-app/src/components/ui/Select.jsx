import { ChevronDown } from 'lucide-react';

export default function Select({
  label,
  id,
  name,
  error,
  hint,
  options = [],
  placeholder,
  className = '',
  children,
  ...props
}) {
  const selectId = id ?? name;
  const descriptionId = error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-modus-text">
          {label}
        </label>
      )}

      <div className="relative">
        <select
          id={selectId}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionId}
          className={`min-h-12 w-full appearance-none rounded-lg border bg-white px-3.5 pr-10 text-base text-modus-text transition-colors disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
            error
              ? 'border-modus-error'
              : 'border-modus-border/70 hover:border-modus-francia'
          } ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-modus-muted"
          aria-hidden="true"
        />
      </div>

      {error ? (
        <p id={`${selectId}-error`} role="alert" className="text-sm text-modus-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${selectId}-hint`} className="text-sm text-modus-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
