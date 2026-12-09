import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Lock,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORIES, DEPARTMENTS } from '../../lib/constants';
import Spinner from '../common/Spinner';
import Reveal from '../ui/Reveal';

const EMPTY_FORM = {
  name: '',
  email: '',
  department: '',
  category: '',
  title: '',
  description: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(name, value) {
  const trimmed = typeof value === 'string' ? value.trim() : value;

  switch (name) {
    case 'name':
      if (!trimmed) return 'Enter your full name.';
      if (trimmed.length < 2) return 'Enter at least 2 characters.';
      return '';
    case 'email':
      if (!trimmed) return 'Enter your email address.';
      if (!EMAIL_PATTERN.test(trimmed)) return 'Enter a valid email address.';
      return '';
    case 'department':
      if (!trimmed) return 'Select the department your suggestion relates to.';
      return '';
    case 'category':
      if (!trimmed) return 'Choose a category for your suggestion.';
      return '';
    case 'title':
      if (!trimmed) return 'Add a short title for your suggestion.';
      if (trimmed.length < 5) return 'Use at least 5 characters.';
      if (trimmed.length > 120) return 'Keep the title under 120 characters.';
      return '';
    case 'description':
      if (!trimmed) return 'Describe your suggestion.';
      if (trimmed.length < 20) return 'Please add at least 20 characters.';
      if (trimmed.length > 1000) return 'Keep the description under 1000 characters.';
      return '';
    default:
      return '';
  }
}

function RequiredMark() {
  return (
    <>
      <span className="text-danger" aria-hidden="true">
        {' '}
        *
      </span>
      <span className="sr-only"> (required)</span>
    </>
  );
}

function FieldError({ id, children }) {
  if (!children) return null;

  return (
    <p id={id} className="field-error" role="alert">
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export default function SuggestionForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [reference, setReference] = useState('');
  const timerRef = useRef(null);
  const successHeadingRef = useRef(null);

  const isSubmitting = status === 'submitting';
  const isSuccess = status === 'success';
  const totalFields = Object.keys(EMPTY_FORM).length;
  const completedFields = Object.keys(EMPTY_FORM).filter((field) =>
    String(form[field] ?? '').trim(),
  ).length;
  const progressPercent = Math.round((completedFields / totalFields) * 100);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (isSuccess) successHeadingRef.current?.focus();
  }, [isSuccess]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));

    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    // Only validate known fields; category is a radio group validated on submit.
    if (name === 'category' || !Object.prototype.hasOwnProperty.call(EMPTY_FORM, name)) {
      return;
    }
    setErrors((previous) => ({ ...previous, [name]: validateField(name, value) }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = Object.keys(EMPTY_FORM).reduce((accumulator, field) => {
      accumulator[field] = validateField(field, form[field]);
      return accumulator;
    }, {});

    setErrors(nextErrors);

    const firstInvalid = Object.keys(nextErrors).find((field) => nextErrors[field]);
    if (firstInvalid) {
      const element =
        firstInvalid === 'category'
          ? document.querySelector('input[name="category"]')
          : document.getElementById(`suggestion-${firstInvalid}`);
      element?.focus();
      return;
    }

    setStatus('submitting');
    timerRef.current = window.setTimeout(() => {
      const year = new Date().getFullYear();
      const sequence = String(Math.floor(1000 + Math.random() * 9000));
      setReference(`DSB-${year}-${sequence}`);
      setStatus('success');
      timerRef.current = null;
    }, 1200);
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setStatus('idle');
    setReference('');
  };

  const departmentErrorId = errors.department ? 'suggestion-department-error' : undefined;
  const categoryErrorId = errors.category ? 'suggestion-category-error' : undefined;
  const descriptionHintId = 'suggestion-description-hint';
  const descriptionDescribedBy = errors.description
    ? `suggestion-description-error ${descriptionHintId}`
    : descriptionHintId;

  return (
    <section id="submit" className="section-padding border-b border-border bg-surface">
      <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <Reveal>
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow">Submit a suggestion</p>
            <h2 className="mt-3 text-balance text-2xl font-semibold tracking-tight text-primary sm:text-[32px]">
              Tell us what would make your neighbourhood better.
            </h2>
            <p className="prose-measure mt-4 text-base leading-7 text-ink-muted">
              Use this form to share an idea, report a civic issue, or propose an improvement.
              Your suggestion is routed to the department best placed to respond.
            </p>

            <ul className="mt-7 space-y-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Sent to the responsible department',
                  text: 'Your submission is matched to the team that handles the issue.',
                },
                {
                  icon: Clock3,
                  title: 'Updates sent by email',
                  text: 'Receive a reference number and status notifications as work progresses.',
                },
                {
                  icon: Lock,
                  title: 'Personal details protected',
                  text: 'Your name and email are never shown on the public suggestions board.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-50 text-accent-700">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-primary">{item.title}</h3>
                      <p className="mt-0.5 text-sm leading-6 text-ink-muted">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 rounded-xl border border-border bg-surface-muted p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Phone className="h-4 w-4 text-accent-700" aria-hidden="true" />
                Need help with this form?
              </p>
              <p className="mt-1 text-sm leading-6 text-ink-muted">
                Call{' '}
                <a
                  href="tel:+911800000000"
                  className="font-medium text-primary underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
                >
                  1800 000 0000
                </a>{' '}
                Monday to Friday, 9:00 am – 5:00 pm.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="min-w-0">
          {isSuccess ? (
            <div className="card-surface p-6 sm:p-8" role="status" aria-live="polite">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-status-resolved-bg text-status-resolved">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2
                ref={successHeadingRef}
                tabIndex={-1}
                className="mt-5 text-2xl font-semibold text-primary focus:outline-none"
              >
                Suggestion submitted
              </h2>
              <p className="mt-2 max-w-lg text-base leading-7 text-ink-muted">
                Thank you{form.name.trim() ? `, ${form.name.trim().split(' ')[0]}` : ''}. Your
                suggestion has been received and routed to the {form.department}.
              </p>

              <div className="mt-6 rounded-xl border border-border bg-surface-muted p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                  Your reference number
                </p>
                <p className="mt-1 font-mono text-xl font-semibold tracking-wide text-primary">
                  {reference}
                </p>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  Keep this number to track updates. A confirmation will be sent to{' '}
                  <span className="font-medium text-ink">{form.email}</span>.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a href="#track" className="btn btn-primary">
                  View public suggestions
                </a>
                <button type="button" className="btn btn-secondary" onClick={handleReset}>
                  Submit another suggestion
                </button>
              </div>
            </div>
          ) : (
            <div className="card-surface overflow-hidden">
              <div className="border-b border-border px-6 py-5 sm:px-8">
                <h2 className="text-lg font-semibold text-primary">Suggestion details</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Fields marked with an asterisk (*) are required.
                </p>
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-ink-subtle">
                    <span>Form progress</span>
                    <span className="tabular-nums">
                      {completedFields} of {totalFields} completed
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                    aria-label="Form completion"
                  >
                    <div
                      className="h-full rounded-full bg-accent transition-[width] duration-300 motion-safe-only"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              <form
                className="p-6 sm:p-8"
                onSubmit={handleSubmit}
                onBlur={handleBlur}
                noValidate
                aria-busy={isSubmitting}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="suggestion-name" className="field-label">
                      Full name
                      <RequiredMark />
                    </label>
                    <input
                      id="suggestion-name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      autoComplete="name"
                      placeholder="Your full name"
                      required
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'suggestion-name-error' : undefined}
                      className={`input-control ${errors.name ? 'input-invalid' : ''}`}
                    />
                    <FieldError id="suggestion-name-error">{errors.name}</FieldError>
                  </div>

                  <div>
                    <label htmlFor="suggestion-email" className="field-label">
                      Email address
                      <RequiredMark />
                    </label>
                    <input
                      id="suggestion-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email
                          ? 'suggestion-email-hint suggestion-email-error'
                          : 'suggestion-email-hint'
                      }
                      className={`input-control ${errors.email ? 'input-invalid' : ''}`}
                    />
                    <p id="suggestion-email-hint" className="field-hint">
                      Used only to send status updates. Never published.
                    </p>
                    <FieldError id="suggestion-email-error">{errors.email}</FieldError>
                  </div>
                </div>

                <div className="mt-5">
                  <label htmlFor="suggestion-department" className="field-label">
                    Department
                    <RequiredMark />
                  </label>
                  <div className="relative">
                    <select
                      id="suggestion-department"
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                      required
                      aria-invalid={Boolean(errors.department)}
                      aria-describedby={departmentErrorId}
                      className={`input-control appearance-none pr-10 ${
                        errors.department ? 'input-invalid' : ''
                      }`}
                    >
                      <option value="">Select a department</option>
                      {DEPARTMENTS.map((department) => (
                        <option key={department} value={department}>
                          {department}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                      aria-hidden="true"
                    />
                  </div>
                  <FieldError id="suggestion-department-error">{errors.department}</FieldError>
                </div>

                <fieldset
                  className="mt-5"
                  aria-invalid={Boolean(errors.category)}
                  aria-required="true"
                  aria-describedby={categoryErrorId}
                >
                  <legend className="field-label">
                    Category
                    <RequiredMark />
                  </legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {CATEGORIES.map((category) => (
                      <label key={category.value} className="relative block cursor-pointer">
                        <input
                          type="radio"
                          name="category"
                          value={category.value}
                          checked={form.category === category.value}
                          onChange={handleChange}
                          className="peer sr-only"
                          aria-invalid={Boolean(errors.category)}
                          aria-describedby={categoryErrorId}
                        />
                        <span className="flex items-center justify-center rounded-xl border border-border-strong bg-surface px-3 py-2.5 text-center text-sm font-medium text-ink-muted transition-colors hover:border-primary/30 hover:bg-primary-50 peer-checked:border-accent peer-checked:bg-accent-50 peer-checked:font-semibold peer-checked:text-accent-800 peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2">
                          {category.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  <FieldError id="suggestion-category-error">{errors.category}</FieldError>
                </fieldset>

                <div className="mt-5">
                  <label htmlFor="suggestion-title" className="field-label">
                    Suggestion title
                    <RequiredMark />
                  </label>
                  <input
                    id="suggestion-title"
                    name="title"
                    type="text"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Summarise your suggestion in one line"
                    maxLength={120}
                    required
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={errors.title ? 'suggestion-title-error' : undefined}
                    className={`input-control ${errors.title ? 'input-invalid' : ''}`}
                  />
                  <FieldError id="suggestion-title-error">{errors.title}</FieldError>
                </div>

                <div className="mt-5">
                  <label htmlFor="suggestion-description" className="field-label">
                    Description
                    <RequiredMark />
                  </label>
                  <textarea
                    id="suggestion-description"
                    name="description"
                    rows={5}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the issue or idea, where it applies, and the outcome you would like to see."
                    maxLength={1000}
                    required
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={descriptionDescribedBy}
                    className={`input-control resize-y ${
                      errors.description ? 'input-invalid' : ''
                    }`}
                  />
                  <div className="mt-1.5 flex items-start justify-between gap-3">
                    <p id={descriptionHintId} className="text-xs leading-5 text-ink-subtle">
                      Please add at least 20 characters. Do not include sensitive personal
                      information.
                    </p>
                    <span
                      className="shrink-0 text-xs tabular-nums text-ink-subtle"
                      aria-hidden="true"
                    >
                      {form.description.length}/1000
                    </span>
                  </div>
                  <FieldError id="suggestion-description-error">{errors.description}</FieldError>
                </div>

                <div className="mt-7 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-start gap-2 text-xs leading-5 text-ink-subtle sm:max-w-xs">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    By submitting, you confirm this information is accurate and may be reviewed
                    by local officials.
                  </p>
                  <button
                    type="submit"
                    className="btn btn-primary w-full shrink-0 px-5 py-3 sm:w-auto"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Spinner size="sm" label="Submitting suggestion" />
                        Submitting…
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Submit suggestion
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
