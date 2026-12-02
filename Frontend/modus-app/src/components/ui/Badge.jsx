export default function Badge({ tone = 'info', className = '', children }) {
  const tones = {
    info: 'bg-modus-aciano text-modus-prusia',
    neutral: 'bg-slate-100 text-modus-muted',
    success: 'bg-green-100 text-modus-success',
    warning: 'bg-amber-100 text-modus-warning',
    danger: 'bg-red-100 text-modus-error',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-caption ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
