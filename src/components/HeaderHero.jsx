import { useEffect, useState } from 'react';
import { Flame, Phone, Plus, Sparkles } from 'lucide-react';
import { formatPrice } from '../utils/formatCurrency.js';

export function HeaderHero({ config, featuredProduct, onSelectProduct, onQuickAdd }) {
  const { business, whatsappNumbers } = config;
  const slides =
    Array.isArray(business.heroSlides) && business.heroSlides.length > 0
      ? business.heroSlides
      : business.heroBackground
        ? [business.heroBackground]
        : [];
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <header
      className="relative overflow-hidden text-white"
      style={{ backgroundColor: 'var(--brand-dark)' }}
    >
      {/* Carrusel de fondo oscuro a muy baja opacidad */}
      {slides.length > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {slides.map((src, index) => (
            <img
              key={`${src}-${index}`}
              src={src}
              alt=""
              width={1200}
              height={640}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                index === slideIndex ? 'opacity-20' : 'opacity-0'
              }`}
            />
          ))}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, color-mix(in srgb, var(--brand-dark) 80%, transparent), color-mix(in srgb, var(--brand-dark) 86%, transparent), var(--brand-dark))',
            }}
          />
        </div>
      )}

      {/* Motivo sutil japonés de nubes/olas inspirado en el branding local */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full opacity-20"
      >
        <path
          d="M0,44 C150,86 300,8 460,48 C620,88 760,12 920,46 C1040,70 1130,36 1200,26 L1200,0 L0,0 Z"
          fill="var(--brand-secondary)"
        />
        <path
          d="M0,22 C180,62 340,0 520,30 C700,60 880,8 1060,36 C1130,48 1170,40 1200,32 L1200,0 L0,0 Z"
          fill="var(--brand-primary)"
        />
      </svg>

      <div className="relative mx-auto max-w-5xl px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-10">
        {/* Identidad superior */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src={business.logo}
              alt={`Logo de ${business.name}`}
              width={72}
              height={72}
              fetchPriority="high"
              className="h-16 w-16 shrink-0 rounded-full border-2 object-cover shadow-md sm:h-18 sm:w-18"
              style={{ borderColor: 'var(--brand-accent)' }}
            />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {business.name}
              </h1>
              <p
                className="text-sm font-semibold tracking-wide"
                style={{ color: 'var(--brand-secondary)' }}
              >
                {business.handle}
              </p>
              <p className="mt-0.5 text-xs text-white/75 sm:text-sm">{business.tagline}</p>
            </div>
          </div>

          {/* Teléfonos directos */}
          <div className="flex flex-wrap gap-2">
            {whatsappNumbers.map((line) => (
              <a
                key={line.id}
                href={`tel:${line.phone}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ outlineColor: 'var(--brand-accent)' }}
              >
                <Phone
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                  style={{ color: 'var(--brand-accent)' }}
                />
                <span className="tabular-nums">{line.display}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Tarjeta destacada de temporada (Sushi-Lito) */}
        {featuredProduct && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/12 bg-white/8 p-3.5 backdrop-blur-xs sm:p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[200px_1fr] sm:items-center">
              <div className="relative overflow-hidden rounded-xl bg-black/40">
                <img
                  src={featuredProduct.image}
                  alt={featuredProduct.name}
                  width={320}
                  height={192}
                  fetchPriority="high"
                  className="h-48 w-full object-cover sm:h-44"
                />
                {featuredProduct.badge && (
                  <span
                    className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm"
                    style={{
                      backgroundColor: 'var(--brand-accent)',
                      color: '#111315',
                    }}
                  >
                    <Sparkles aria-hidden="true" className="h-3 w-3" />
                    {featuredProduct.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-col justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-white sm:text-2xl">
                      {featuredProduct.name}
                    </h2>
                    <span
                      className="tabular-nums text-xl font-extrabold sm:text-2xl"
                      style={{ color: 'var(--brand-accent)' }}
                    >
                      {formatPrice(featuredProduct.price, business.currencySymbol)}
                    </span>
                  </div>

                  <div className="mt-2 space-y-1 text-sm text-white/85">
                    {featuredProduct.inside && (
                      <p>
                        <strong className="text-white">PD:</strong> {featuredProduct.inside}
                      </p>
                    )}
                    {featuredProduct.outside && (
                      <p>
                        <strong className="text-white">PF:</strong> {featuredProduct.outside}
                      </p>
                    )}
                  </div>

                  {featuredProduct.spicy && (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white/90">
                      <Flame aria-hidden="true" className="h-3.5 w-3.5 text-orange-400" />
                      Toque picante · personalizable
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onQuickAdd(featuredProduct)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-transform active:scale-[0.98] sm:flex-none"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    <Plus aria-hidden="true" className="h-4 w-4" />
                    Agregar al pedido
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(featuredProduct)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/12"
                  >
                    Cambios o notas
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
