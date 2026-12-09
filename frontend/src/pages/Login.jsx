import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Eye, EyeOff, Landmark, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastProvider';
import Spinner from '../components/common/Spinner';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_ACCOUNTS = [
  { label: 'Citizen', email: 'citizen@demo.com', password: 'Demo@1234' },
  { label: 'Official', email: 'official@demo.com', password: 'Demo@1234' },
  { label: 'Admin', email: 'admin@demo.com', password: 'Demo@1234' },
];

function validate(values) {
  const errors = {};
  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (!values.password) errors.password = 'Enter your password.';
  return errors;
}

function roleHome(role) {
  if (role === 'ADMIN' || role === 'OFFICIAL') return '/dashboard';
  return '/';
}

export default function Login() {
  const { login, isAuthenticated, status, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const prefersReducedMotion = usePrefersReducedMotion();
  const emailRef = useRef(null);

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    document.title = 'Sign in · Digital Suggestion Box';
  }, []);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(location.state?.from?.pathname || roleHome(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate, location.state]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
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
      const signedIn = await login(values.email.trim(), values.password);
      navigate(location.state?.from?.pathname || roleHome(signedIn.role), { replace: true });
    } catch (error) {
      const message =
        error?.status === 401
          ? 'The email or password is incorrect. Please try again.'
          : error?.message || 'Unable to sign in right now. Please try again.';
      setFormError(message);
      toast({ variant: 'error', title: 'Sign in failed', description: message });
    } finally {
      setSubmitting(false);
    }
  };

  const useDemo = (account) => {
    setValues({ email: account.email, password: account.password });
    setErrors({});
    setFormError('');
  };

  const isHydrating = status === 'loading';

  return (
    <div className="grid min-h-screen bg-surface-canvas lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-primary px-10 py-12 text-primary-100 lg:flex lg:flex-col xl:px-16">
        <Link to="/" className="relative inline-flex items-center gap-3 self-start rounded-xl" aria-label="Digital Suggestion Box home">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-inset ring-white/15">
            <Landmark className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-semibold text-white">Digital Suggestion Box</span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-primary-200">Local Governance Portal</span>
          </span>
        </Link>

        <div className="relative mt-auto max-w-md py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-200">Welcome back</p>
          <h1 className="mt-4 text-3xl font-semibold leading-tight text-white xl:text-4xl">Your voice helps your community work better.</h1>
          <p className="mt-4 text-base leading-7 text-primary-200">
            Sign in to submit suggestions, follow progress, and stay connected with your local administration.
          </p>
          <ul className="mt-10 space-y-4 text-sm text-primary-100">
            {[
              'Submit ideas and civic concerns in minutes',
              'Track status updates from review to resolution',
              'A trusted, transparent channel for community voices',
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

        <p className="relative text-xs text-primary-200">Secure access for citizens and municipal staff.</p>
      </aside>

      <main id="main-content" className="flex flex-col px-4 py-8 sm:px-8 lg:px-10 xl:px-16">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-ink-muted transition-colors hover:text-primary">
            <span aria-hidden="true">←</span> Back to home
          </Link>
          <Link to="/register" className="text-sm font-medium text-accent-700 hover:text-accent-800">
            Create account
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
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

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 lg:mt-0">Account</p>
            <h2 className="mt-2 text-2xl font-semibold text-primary">Sign in</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">Use your email and password to continue.</p>

            {formError && (
              <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="leading-6">{formError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label htmlFor="login-email" className="field-label">Email address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                  <input
                    ref={emailRef}
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    value={values.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'login-email-error' : undefined}
                    placeholder="you@example.com"
                    className={`input-control pl-10 ${errors.email ? 'input-invalid' : ''}`}
                  />
                </div>
                {errors.email && <p id="login-email-error" className="field-error">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="login-password" className="field-label">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={values.password}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'login-password-error' : undefined}
                    placeholder="Enter your password"
                    className={`input-control pl-10 pr-11 ${errors.password ? 'input-invalid' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-primary"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
                {errors.password && <p id="login-password-error" className="field-error">{errors.password}</p>}
              </div>

              <button type="submit" disabled={submitting || isHydrating} className="btn btn-primary w-full py-3">
                {submitting ? (
                  <>
                    <Spinner size="sm" label="Signing in" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 rounded-xl border border-border bg-surface-muted px-4 py-3">
              <p className="text-xs font-semibold text-ink">Use a demo account</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => useDemo(account)}
                    className="rounded-full border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary-50"
                  >
                    {account.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-5 text-ink-muted">Password for all demo accounts: <span className="font-semibold text-ink">Demo@1234</span></p>
            </div>

            <p className="mt-6 text-sm text-ink-muted">
              New here?{' '}
              <Link to="/register" className="font-semibold text-accent-700 hover:text-accent-800">Create an account</Link>
            </p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
