import { Clock3, Landmark, Mail, MapPin, Phone } from 'lucide-react';
import { APP_NAME } from '../../lib/constants';

const QUICK_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Departments', href: '#departments' },
  { label: 'Public suggestions', href: '#track' },
  { label: 'Frequently asked questions', href: '#faq' },
];

const LEGAL_LINKS = [
  { label: 'Privacy policy', href: '#privacy' },
  { label: 'Accessibility statement', href: '#accessibility' },
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-primary text-primary-100">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="sm:col-span-2 lg:col-span-5">
          <a
            href="#home"
            className="inline-flex items-center gap-3 rounded-lg"
            aria-label={`${APP_NAME} home`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-inset ring-white/15">
              <Landmark className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold text-white">{APP_NAME}</span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-primary-200">
                Local Governance Portal
              </span>
            </span>
          </a>
          <p className="mt-5 max-w-sm text-sm leading-6 text-primary-200">
            An official civic engagement platform for residents to share ideas, raise concerns,
            and follow the work of local government.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-primary-200 ring-1 ring-inset ring-white/10">
            <Clock3 className="h-3.5 w-3.5 text-accent-200" aria-hidden="true" />
            Online submissions are accepted 24 hours a day.
          </p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-200">
            Quick links
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-primary-200 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-200">
            Contact the office
          </h2>
          <address className="mt-4 space-y-3 text-sm not-italic text-primary-200">
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-200" aria-hidden="true" />
              <span>
                Local Governance Office
                <br />
                Civic Centre, Main Road
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-accent-200" aria-hidden="true" />
              <a
                href="tel:+911800000000"
                className="underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                1800 000 0000
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-accent-200" aria-hidden="true" />
              <a
                href="mailto:suggestions@localgov.gov"
                className="break-all underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                suggestions@localgov.gov
              </a>
            </p>
            <p className="flex items-start gap-2.5">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-accent-200" aria-hidden="true" />
              <span>
                Monday to Friday
                <br />
                9:00 am – 5:00 pm
              </span>
            </p>
          </address>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page py-6">
          <p className="max-w-4xl text-xs leading-6 text-primary-200">
            <span className="font-semibold text-white">Accessibility:</span> This portal targets
            WCAG 2.2 AA and supports keyboard navigation, visible focus, and reduced motion. To
            request another format or report a barrier, email{' '}
            <a
              href="mailto:accessibility@localgov.gov"
              className="underline underline-offset-4 hover:text-white"
            >
              accessibility@localgov.gov
            </a>{' '}
            or call 1800 000 0000.
          </p>

          <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-primary-200 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {APP_NAME}. An official civic engagement platform.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {LEGAL_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
