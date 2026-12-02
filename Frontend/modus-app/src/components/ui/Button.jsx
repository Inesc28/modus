import { Loader2 } from 'lucide-react';

const variants = {
  primary:
    'bg-modus-oceano text-white hover:bg-modus-prusia active:bg-modus-prusia disabled:bg-slate-300 disabled:text-slate-500',
  secondary:
    'bg-modus-pervinca text-modus-prusia hover:bg-modus-aciano active:bg-modus-aciano disabled:bg-slate-200 disabled:text-slate-400',
  ghost:
    'bg-transparent text-modus-oceano hover:bg-modus-pervinca/60 active:bg-modus-pervinca disabled:text-slate-400',
  light:
    'bg-modus-pervinca text-modus-prusia hover:bg-modus-aciano active:bg-modus-aciano disabled:bg-white/40 disabled:text-modus-prusia/60',
  danger:
    'bg-modus-error text-white hover:bg-red-800 active:bg-red-900 disabled:bg-red-200 disabled:text-red-50',
};

const sizes = {
  md: 'min-h-12 px-5 text-sm',
  lg: 'min-h-14 px-6 text-base',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
