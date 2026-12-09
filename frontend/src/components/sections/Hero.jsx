import { ArrowRight, ShieldCheck } from 'lucide-react';
import Reveal from '../ui/Reveal';

export default function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="hero-surface border-b border-border"
    >
      <div className="container-page py-16 sm:py-20 lg:py-24">
        <div className="max-w-3xl">
          <Reveal animateOnView={false}>
            <p className="inline-flex items-center gap-2 rounded-full border border-accent-200 bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-800">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Official citizen feedback channel
            </p>
          </Reveal>

          <Reveal animateOnView={false} delay={0.06}>
            <h1
              id="hero-heading"
              className="mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-tight text-primary sm:text-5xl lg:text-[56px] lg:leading-[1.08]"
            >
              Your voice can shape a better community.
            </h1>
          </Reveal>

          <Reveal animateOnView={false} delay={0.12}>
            <p className="mt-6 max-w-[60ch] text-lg leading-8 text-ink-muted">
              Share an idea or civic concern with your local government, then follow it from
              review to resolution.
            </p>
          </Reveal>

          <Reveal animateOnView={false} delay={0.18}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#submit" className="btn btn-primary px-5 py-3">
                Submit Suggestion
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#how-it-works" className="btn btn-secondary px-5 py-3">
                See how it works
              </a>
            </div>
          </Reveal>

          <Reveal animateOnView={false} delay={0.24}>
            <p className="mt-8 flex items-start gap-2.5 text-sm font-medium text-ink-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
              Your voice reaches your local governing body.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
