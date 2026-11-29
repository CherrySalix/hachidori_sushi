import { Phone } from 'lucide-react';

export function Footer({ config }) {
  const { business, whatsappNumbers } = config;
  const socialLinks = business.socialLinks || {};

  return (
    <footer
      className="mt-14 border-t border-black/10 text-white"
      style={{ backgroundColor: 'var(--brand-dark)' }}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8 pb-28 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:pb-12">
        <div className="flex items-center gap-3">
          <img
            src={business.logo}
            alt={business.name}
            width={48}
            height={48}
            className="h-12 w-12 rounded-full border object-cover"
            style={{ borderColor: 'var(--brand-accent)' }}
          />
          <div>
            <p className="font-display text-base font-bold">{business.name}</p>
            <p className="text-xs font-medium" style={{ color: 'var(--brand-secondary)' }}>
              {business.handle}
            </p>
            <p className="mt-0.5 text-xs text-white/70">{business.hoursNote}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {whatsappNumbers.map((line) => (
            <a
              key={line.id}
              href={`https://wa.me/${business.countryCode}${line.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <Phone
                aria-hidden="true"
                className="h-3.5 w-3.5"
                style={{ color: 'var(--brand-accent)' }}
              />
              <span className="tabular-nums">{line.display}</span>
            </a>
          ))}

          {socialLinks.instagram && (
            <a
              href={socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram de ${business.name}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white transition hover:bg-white/15"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
          )}

          {socialLinks.facebook && (
            <a
              href={socialLinks.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Facebook de ${business.name}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white transition hover:bg-white/15"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
