import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

const TONES = {
  success: {
    wrapper: 'border-green-200 bg-green-50 text-modus-success',
    icon: CheckCircle2,
    role: 'status',
  },
  warning: {
    wrapper: 'border-amber-200 bg-amber-50 text-modus-warning',
    icon: AlertTriangle,
    role: 'status',
  },
  error: {
    wrapper: 'border-red-200 bg-red-50 text-modus-error',
    icon: AlertCircle,
    role: 'alert',
  },
  info: {
    wrapper: 'border-blue-200 bg-blue-50 text-modus-oceano',
    icon: Info,
    role: 'status',
  },
};

export default function Alert({ tone = 'info', title, children, action }) {
  const config = TONES[tone] ?? TONES.info;
  const Icon = config.icon;

  return (
    <div
      role={config.role}
      className={`flex items-start gap-3 rounded-card border px-4 py-3 ${config.wrapper}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="text-sm font-semibold">{title}</p>}
        {children && <div className="text-sm text-modus-muted">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
