import { CheckCircle2, ClipboardCheck, PenLine } from 'lucide-react';
import Reveal from '../ui/Reveal';

const STEPS = [
  {
    icon: PenLine,
    title: 'Submit your suggestion',
    description:
      'Share an idea or concern, choose the relevant department, and add the details officials need to act.',
  },
  {
    icon: ClipboardCheck,
    title: 'Official review',
    description:
      'The responsible department reviews your submission, confirms the next steps, and updates its status.',
  },
  {
    icon: CheckCircle2,
    title: 'Track resolution',
    description:
      'Follow progress from pending to in review to resolved, with a clear record of official action.',
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="section-padding border-b border-border bg-surface-muted/60"
    >
      <div className="container-page">
        <Reveal>
          <div className="max-w-2xl">
            <p className="eyebrow">How it works</p>
            <h2
              id="how-it-works-heading"
              className="mt-3 text-balance text-2xl font-semibold tracking-tight text-primary sm:text-[32px]"
            >
              A clear path from your idea to local action
            </h2>
            <p className="prose-measure mt-4 text-base leading-7 text-ink-muted">
              The process is designed to be simple for residents and accountable to the
              community.
            </p>
          </div>
        </Reveal>

        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.title} as="li" delay={index * 0.06} className="h-full">
                <article className="card-surface h-full p-6 transition-shadow duration-200 hover:shadow-card-hover">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-100">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-ink-subtle">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-primary">{step.title}</h3>
                  <p className="mt-2 text-base leading-7 text-ink-muted">{step.description}</p>
                </article>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
