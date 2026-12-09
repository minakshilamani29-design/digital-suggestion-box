import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Landmark,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/common/Spinner';
import ThemeToggle from '../../components/ui/ThemeToggle';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};
  if (!values.email.trim()) {
    errors.email = 'Enter your administrator email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.password) {
    errors.password = 'Enter your password.';
  }
  return errors;
}

export default function AdminLogin() {
  const { login, isAuthenticated, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const emailRef = useRef(null);

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    document.title = 'Administrator sign in · Digital Suggestion Box';
  }, []);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    setFormError('');

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.email) emailRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await login(values.email.trim(), values.password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(
        error?.status === 401
          ? 'The email or password is incorrect. Please try again.'
          : error?.message || 'Unable to sign in right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isHydrating = status === 'loading';

  return (
    <div className="grid min-h-screen bg-surface-canvas lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-primary px-10 py-12 text-primary-100 lg:flex lg:flex-col xl:px-16">

        <Link
          to="/"
          className="relative inline-flex items-center gap-3 self-start rounded-xl"
          aria-label="Digital Suggestion Box home"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-inset ring-white/15">
            <Landmark className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-semibold text-white">Digital Suggestion Box</span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-primary-200">
              Local Governance Portal
            </span>
          </span>
        </Link>

        <div className="relative mt-auto max-w-md py-12">
          <p className="eyebrow text-accent-200">Administration</p>
          <h1 className="mt-4 text-3xl font-semibold leading-tight text-white xl:text-4xl">
            A clear view of every community voice.
          </h1>
          <p className="mt-4 text-base leading-7 text-primary-200">
            Review incoming suggestions, track resolution progress, and keep residents informed
            with timely, accountable responses.
          </p>

          <ul className="mt-10 space-y-4 text-sm text-primary-100">
            {[
              'Live submission trends and resolution metrics',
              'Department-level workload and category insights',
              'One place to triage, respond, and close suggestions',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-accent-200 ring-1 ring-inset ring-white/10">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-primary-200">
          Authorised municipal staff only. Activity may be logged for accountability.
        </p>
      </aside>

      <main
        id="main-content"
        className="relative flex flex-col overflow-hidden px-4 py-8 sm:px-8 lg:px-10 xl:px-16"
      >
        <div className="relative flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-ink-muted transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to public site
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary ring-1 ring-inset ring-border sm:inline-flex">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Secure access
            </span>
            <ThemeToggle />
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-10">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            <div className="lg:hidden">
              <Link to="/" className="inline-flex items-center gap-3 rounded-xl">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                  <Landmark className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-base font-semibold text-primary">Digital Suggestion Box</span>
              </Link>
            </div>

            <h2 className="mt-6 text-2xl font-semibold text-primary lg:mt-0">
              Administrator sign in
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Enter your municipal administrator credentials to open the dashboard.
            </p>

            {formError && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="leading-6">{formError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label htmlFor="admin-email" className="field-label">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                    aria-hidden="true"
                  />
                  <input
                    ref={emailRef}
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    value={values.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'admin-email-error' : undefined}
                    placeholder="name@localgov.gov"
                    className={`input-control pl-10 ${errors.email ? 'input-invalid' : ''}`}
                  />
                </div>
                {errors.email && (
                  <p id="admin-email-error" className="field-error">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="admin-password" className="field-label">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={values.password}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'admin-password-error' : undefined}
                    placeholder="Enter your password"
                    className={`input-control pl-10 pr-11 ${
                      errors.password ? 'input-invalid' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-primary"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="admin-password-error" className="field-error">
                    {errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || isHydrating}
                className="btn btn-primary w-full py-3"
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" label="Signing in" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in to dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 rounded-xl border border-border bg-surface-muted px-4 py-3 text-xs leading-5 text-ink-muted">
              Administrator accounts are created by the backend seed script. Use the credentials
              printed by <code className="font-semibold text-ink">npm run prisma:seed</code>.
            </p>
          </motion.div>
        </div>

        <p className="text-center text-xs text-ink-subtle">
          © {new Date().getFullYear()} Digital Suggestion Box · Local Governance Office
        </p>
      </main>
    </div>
  );
}
