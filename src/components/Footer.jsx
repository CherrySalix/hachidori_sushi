import { Phone } from 'lucide-react';

export function Footer({ config }) {
  const { business, whatsappNumbers } = config;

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

        <div className="flex flex-wrap gap-2">
          {whatsappNumbers.map((line) => (
            <a
              key={line.id}
              href={`https://wa.me/${business.countryCode}${line.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <Phone className="h-3.5 w-3.5" style={{ color: 'var(--brand-accent)' }} />
              <span className="tabular-nums">{line.display}</span>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
