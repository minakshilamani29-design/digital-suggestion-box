import { Accessibility, ChevronDown, Lock, Mail, Phone } from 'lucide-react';
import Reveal from '../ui/Reveal';

const QUESTIONS = [
  {
    question: 'Who sees my suggestion?',
    answer:
      'Your suggestion is routed to the department responsible for that service area. Officials in that department can review the details and record a response. The public suggestions board shows the suggestion title, description, department, category, and status — never your name or email address.',
    open: true,
  },
  {
    question: 'Will my personal details be published?',
    answer:
      'No. Your name and email address are used only to acknowledge your submission and send status updates. They are not shown on the public board and are not included in public exports.',
  },
  {
    question: 'How long will a response take?',
    answer:
      'Most suggestions are acknowledged immediately and reviewed within five working days. Resolution time depends on the issue and the work required. The status shown on your suggestion is the current, official position.',
  },
  {
    question: 'How do I track progress?',
    answer:
      'Keep the reference number shown after you submit. Public status updates appear in the Public suggestions section as the responsible department reviews and resolves the issue.',
  },
  {
    question: 'Can I get help or request another format?',
    answer:
      'Yes. Call 1800 000 0000, Monday to Friday, 9:00 am – 5:00 pm, or email suggestions@localgov.gov. We can help complete the form, provide information in another format, or record an accessibility barrier.',
  },
];

export default function Transparency() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="section-padding scroll-mt-20 border-b border-border bg-surface"
    >
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <div className="lg:sticky lg:top-24">
              <p className="eyebrow">Transparency</p>
              <h2
                id="faq-heading"
                className="mt-3 text-balance text-2xl font-semibold tracking-tight text-primary sm:text-[32px]"
              >
                Clear answers about privacy, timing, and who sees your suggestion
              </h2>
              <p className="prose-measure mt-4 text-base leading-7 text-ink-muted">
                This portal is designed to be accountable to residents. If something is unclear,
                the civic office is available to help.
              </p>

              <div className="mt-8 rounded-xl border border-border bg-surface-muted p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Phone className="h-4 w-4 text-accent-700" aria-hidden="true" />
                  Need help with this service?
                </p>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  Call{' '}
                  <a
                    href="tel:+911800000000"
                    className="font-medium text-primary underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
                  >
                    1800 000 0000
                  </a>{' '}
                  or email{' '}
                  <a
                    href="mailto:suggestions@localgov.gov"
                    className="break-all font-medium text-primary underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
                  >
                    suggestions@localgov.gov
                  </a>
                  .
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="card-surface px-5 sm:px-6">
              {QUESTIONS.map((item) => (
                <details
                  key={item.question}
                  name="transparency-faq"
                  open={item.open}
                  className="group border-b border-border py-5 last:border-b-0"
                >
                  <summary className="faq-summary flex items-start justify-between gap-4 text-base font-semibold text-primary">
                    {item.question}
                    <ChevronDown
                      className="faq-chevron mt-0.5 h-5 w-5 shrink-0 text-ink-subtle"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="prose-measure mt-3 text-sm leading-7 text-ink-muted">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div id="privacy" className="card-surface scroll-mt-24 p-5 sm:p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-primary">
              <Lock className="h-4 w-4 text-accent-700" aria-hidden="true" />
              Privacy notice
            </h3>
            <p className="mt-2 text-sm leading-7 text-ink-muted">
              Personal details are collected only to acknowledge and respond to your suggestion.
              Names and email addresses are never published. Records are retained in line with
              the local records policy and are available only to authorised officials.
            </p>
          </div>
          <div id="accessibility" className="card-surface scroll-mt-24 p-5 sm:p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-primary">
              <Accessibility className="h-4 w-4 text-accent-700" aria-hidden="true" />
              Accessibility statement
            </h3>
            <p className="mt-2 text-sm leading-7 text-ink-muted">
              This portal targets WCAG 2.2 AA. It supports keyboard navigation, visible focus
              states, semantic landmarks, and reduced-motion preferences. If you meet a barrier,
              email{' '}
              <a
                href="mailto:accessibility@localgov.gov"
                className="font-medium text-primary underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
              >
                accessibility@localgov.gov
              </a>{' '}
              or call 1800 000 0000.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
