import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Eye, EyeOff, Landmark, Lock, Mail, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastProvider';
import Spinner from '../components/common/Spinner';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Enter your full name.';
  else if (values.name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';

  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address.';

  if (!values.password) errors.password = 'Create a password.';
  else if (values.password.length < 8) errors.password = 'Password must be at least 8 characters.';

  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.';

  return errors;
}

function roleHome(role) {
  if (role === 'ADMIN' || role === 'OFFICIAL') return '/dashboard';
  return '/';
}

export default function Register() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const prefersReducedMotion = usePrefersReducedMotion();
  const nameRef = useRef(null);

  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    document.title = 'Create account · Digital Suggestion Box';
  }, []);

  useEffect(() => {
    nameRef.current?.focus();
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
      if (nextErrors.name) nameRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const newUser = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      toast({ variant: 'success', title: 'Account created', description: 'Welcome to the Digital Suggestion Box.' });
      navigate(roleHome(newUser.role), { replace: true });
    } catch (error) {
      const fieldErrors = error?.details?.fields;
      if (fieldErrors && typeof fieldErrors === 'object') {
        const mapped = {};
        for (const [key, msgs] of Object.entries(fieldErrors)) {
          if (Array.isArray(msgs) && msgs[0]) mapped[key] = msgs[0];
        }
        setErrors((prev) => ({ ...prev, ...mapped }));
      }
      const message = error?.message || 'Unable to create your account. Please try again.';
      setFormError(message);
      toast({ variant: 'error', title: 'Registration failed', description: message });
    } finally {
      setSubmitting(false);
    }
  };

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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-200">Get started</p>
          <h1 className="mt-4 text-3xl font-semibold leading-tight text-white xl:text-4xl">A simple way to be heard.</h1>
          <p className="mt-4 text-base leading-7 text-primary-200">
            Create a citizen account to share suggestions, report local issues, and follow how your community responds.
          </p>
          <ul className="mt-10 space-y-4 text-sm text-primary-100">
            {[
              'One account for all your suggestions',
              'Clear status updates you can trust',
              'Your identity is handled with care',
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

        <p className="relative text-xs text-primary-200">Citizen registration. Official accounts are managed by administrators.</p>
      </aside>

      <main id="main-content" className="flex flex-col px-4 py-8 sm:px-8 lg:px-10 xl:px-16">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-ink-muted transition-colors hover:text-primary">
            <span aria-hidden="true">←</span> Back to home
          </Link>
          <Link to="/login" className="text-sm font-medium text-accent-700 hover:text-accent-800">
            Sign in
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

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 lg:mt-0">Citizen account</p>
            <h2 className="mt-2 text-2xl font-semibold text-primary">Create your account</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">It only takes a moment to get started.</p>

            {formError && (
              <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="leading-6">{formError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label htmlFor="reg-name" className="field-label">Full name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                  <input
                    ref={nameRef}
                    id="reg-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'reg-name-error' : undefined}
                    placeholder="Your full name"
                    className={`input-control pl-10 ${errors.name ? 'input-invalid' : ''}`}
                  />
                </div>
                {errors.name && <p id="reg-name-error" className="field-error">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="reg-email" className="field-label">Email address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'reg-email-error' : undefined}
                    placeholder="you@example.com"
                    className={`input-control pl-10 ${errors.email ? 'input-invalid' : ''}`}
                  />
                </div>
                {errors.email && <p id="reg-email-error" className="field-error">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="reg-password" className="field-label">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={values.password}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'reg-password-error' : 'reg-password-hint'}
                    placeholder="At least 8 characters"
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
                {errors.password ? (
                  <p id="reg-password-error" className="field-error">{errors.password}</p>
                ) : (
                  <p id="reg-password-hint" className="field-hint">Use at least 8 characters.</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="field-label">Confirm password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                  <input
                    id="reg-confirm"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={values.confirmPassword}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? 'reg-confirm-error' : undefined}
                    placeholder="Re-enter your password"
                    className={`input-control pl-10 pr-11 ${errors.confirmPassword ? 'input-invalid' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-primary"
                    aria-label={showConfirm ? 'Hide password confirmation' : 'Show password confirmation'}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
                {errors.confirmPassword && <p id="reg-confirm-error" className="field-error">{errors.confirmPassword}</p>}
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3">
                {submitting ? (
                  <>
                    <Spinner size="sm" label="Creating account" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-sm text-ink-muted">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-accent-700 hover:text-accent-800">Sign in</Link>
            </p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
