export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-caption font-semibold uppercase tracking-[0.08em] text-modus-francia">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-h1 text-modus-prusia">{title}</h1>
        {description && <p className="mt-1 text-sm text-modus-muted">{description}</p>}
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
