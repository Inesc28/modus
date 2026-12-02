import { Link } from 'react-router-dom';

export default function AuthShell({
  title,
  subtitle,
  children,
  footerText,
  footerLinkLabel,
  footerLinkTo,
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-modus-surface px-4 py-10">
      <section
        aria-labelledby="auth-title"
        className="w-full max-w-md rounded-card border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <p className="text-caption font-semibold uppercase tracking-wider text-modus-francia">Modus</p>
        <h1 id="auth-title" className="mt-2 text-h1 text-modus-prusia">
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-sm text-modus-muted">{subtitle}</p>}

        <div className="mt-6">{children}</div>

        {footerText && footerLinkTo && (
          <div className="mt-6 flex flex-wrap items-center gap-x-1 text-sm text-modus-muted">
            <span>{footerText}</span>
            <Link
              to={footerLinkTo}
              className="inline-flex min-h-12 items-center font-semibold text-modus-oceano underline-offset-4 hover:underline"
            >
              {footerLinkLabel}
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
