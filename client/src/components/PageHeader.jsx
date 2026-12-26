import { Link } from 'react-router-dom';

export default function PageHeader({ title, subtitle, back }) {
  return (
    <header className="mb-6">
      {back && (
        <Link to={back} className="mb-3 inline-block text-sm font-semibold text-terracotta">
          ← Back
        </Link>
      )}
      <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
      {subtitle && <p className="mt-1 text-secondary">{subtitle}</p>}
    </header>
  );
}
