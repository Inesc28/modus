export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-modus-pervinca text-modus-prusia">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h2 className="text-h3 text-modus-prusia">{title}</h2>
      {description && <p className="max-w-sm text-sm text-modus-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
