import { Link } from 'react-router-dom';
import { Landmark, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-canvas px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary ring-1 ring-inset ring-border">
        <Landmark className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-accent-700">Page not found</p>
      <h1 className="mt-3 text-3xl font-semibold text-primary">This page doesn’t exist</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-ink-muted">
        The page you’re looking for may have been moved or the link may be incorrect.
      </p>
      <Link to="/" className="btn btn-primary mt-8">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to home
      </Link>
    </div>
  );
}
