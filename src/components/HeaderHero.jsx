import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Pause,
  Phone,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { formatPrice } from '../utils/formatCurrency.js';

export function HeaderHero({ config, featuredProducts = [], onSelectProduct, onQuickAdd }) {
  const { business, whatsappNumbers } = config;
  const slides =
    Array.isArray(business.heroSlides) && business.heroSlides.length > 0
      ? business.heroSlides
      : business.heroBackground
        ? [business.heroBackground]
        : [];

  const [slideIndex, setSlideIndex] = useState(0);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const touchStartX = useRef(null);

  const autoplayMs = Number(business.featuredAutoplayMs) > 0
    ? Number(business.featuredAutoplayMs)
    : 3500;
  const hasMultipleFeatured = featuredProducts.length > 1;

  // Carrusel sutil de fondo del banner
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

  // Autoplay del carrusel de productos destacados (se pausa con hover, foco, toque, botón o reduced-motion)
  useEffect(() => {
    if (!hasMultipleFeatured || isPaused || isInteracting) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setFeaturedIndex((prev) => (prev + 1) % featuredProducts.length);
    }, autoplayMs);

    return () => window.clearTimeout(timer);
  }, [hasMultipleFeatured, isPaused, isInteracting, featuredIndex, featuredProducts.length, autoplayMs]);

  useEffect(() => {
    if (featuredIndex >= featuredProducts.length && featuredProducts.length > 0) {
      setFeaturedIndex(0);
    }
  }, [featuredIndex, featuredProducts.length]);

  const goPrevFeatured = () => {
    setFeaturedIndex((prev) => (prev - 1 + featuredProducts.length) % featuredProducts.length);
  };

  const goNextFeatured = () => {
    setFeaturedIndex((prev) => (prev + 1) % featuredProducts.length);
  };

  const handleTouchStart = (e) => {
    setIsInteracting(true);
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    setIsInteracting(false);
    if (!hasMultipleFeatured || touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (delta > 45) goPrevFeatured();
    else if (delta < -45) goNextFeatured();
  };

  return (
    <header
      className="relative overflow-hidden text-white"
      style={{ backgroundColor: 'var(--brand-dark)' }}
    >
      {/* Carrusel de fondo oscuro */}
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
                index === slideIndex ? 'opacity-45' : 'opacity-0'
              }`}
            />
          ))}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, color-mix(in srgb, var(--brand-dark) 52%, transparent), color-mix(in srgb, var(--brand-dark) 66%, transparent), var(--brand-dark))',
            }}
          />
        </div>
      )}

      {/* Motivo sutil japonés de nubes/olas */}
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
              <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-xs sm:text-3xl">
                {business.name}
              </h1>
              <p
                className="text-sm font-semibold tracking-wide drop-shadow-xs"
                style={{ color: 'var(--brand-secondary)' }}
              >
                {business.handle}
              </p>
              <p className="mt-0.5 text-xs text-white/85 sm:text-sm">{business.tagline}</p>
            </div>
          </div>

          {/* Teléfonos directos */}
          <div className="flex flex-wrap gap-2">
            {whatsappNumbers.map((line) => (
              <a
                key={line.id}
                href={`tel:${line.phone}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 bg-black/35 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:border-white/35 hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-offset-2"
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

        {/* Carrusel fluido de productos de temporada / promociones con altura estandarizada */}
        {featuredProducts.length > 0 && (
          <section
            aria-roledescription="carousel"
            aria-label="Productos de temporada y promociones"
            onMouseEnter={() => setIsInteracting(true)}
            onMouseLeave={() => setIsInteracting(false)}
            onFocusCapture={() => setIsInteracting(true)}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setIsInteracting(false);
              }
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-[#0F1417]/82 p-3.5 backdrop-blur-sm sm:p-5"
          >
            {/* Riel horizontal: todos los slides comparten la misma altura sin saltos de layout */}
            <div className="overflow-hidden">
              <div
                className="flex items-stretch transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{ transform: `translateX(-${featuredIndex * 100}%)` }}
              >
                {featuredProducts.map((item, idx) => {
                  const isActive = idx === featuredIndex;
                  const requiresModal =
                    (Array.isArray(item.comboGroups) && item.comboGroups.length > 0) ||
                    (Array.isArray(item.variants) && item.variants.length > 0) ||
                    (Array.isArray(item.extras) && item.extras.length > 0);

                  return (
                    <div
                      key={item.id}
                      aria-hidden={!isActive}
                      className={`w-full shrink-0 transition-opacity duration-500 motion-reduce:transition-none ${
                        isActive ? 'opacity-100' : 'pointer-events-none opacity-45'
                      }`}
                    >
                      <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-[200px_1fr] sm:items-center">
                        <div className="relative overflow-hidden rounded-xl bg-black/40">
                          <img
                            src={item.image}
                            alt={item.name}
                            width={320}
                            height={192}
                            fetchPriority={idx === 0 ? 'high' : undefined}
                            className="h-44 w-full object-cover sm:h-44"
                          />
                          {item.badge && (
                            <span
                              className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm"
                              style={{
                                backgroundColor: 'var(--brand-accent)',
                                color: '#111315',
                              }}
                            >
                              <Sparkles aria-hidden="true" className="h-3 w-3" />
                              {item.badge}
                            </span>
                          )}
                        </div>

                        <div className="flex h-full flex-col justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h2 className="text-xl font-bold text-white sm:text-2xl">
                                {item.name}
                              </h2>
                              <span
                                className="tabular-nums text-xl font-extrabold sm:text-2xl"
                                style={{ color: 'var(--brand-accent)' }}
                              >
                                {formatPrice(item.price, business.currencySymbol)}
                              </span>
                            </div>

                            <div className="mt-2 space-y-1 text-sm text-white/85">
                              {item.inside && (
                                <p className="line-clamp-2">
                                  <strong className="text-white">PD:</strong> {item.inside}
                                </p>
                              )}
                              {item.outside && (
                                <p className="line-clamp-2">
                                  <strong className="text-white">PF:</strong> {item.outside}
                                </p>
                              )}
                              {!item.inside && !item.outside && item.description && (
                                <p className="line-clamp-3 text-white/85">{item.description}</p>
                              )}
                            </div>

                            {item.spicy && (
                              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white/90">
                                <Flame aria-hidden="true" className="h-3.5 w-3.5 text-orange-400" />
                                Toque picante · personalizable
                              </span>
                            )}
                          </div>

                          <div className="mt-auto flex flex-wrap gap-2.5 pt-1">
                            <button
                              type="button"
                              tabIndex={isActive ? 0 : -1}
                              onClick={() =>
                                requiresModal ? onSelectProduct(item) : onQuickAdd(item)
                              }
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-transform active:scale-[0.98] sm:flex-none"
                              style={{ backgroundColor: 'var(--brand-primary)' }}
                            >
                              <Plus aria-hidden="true" className="h-4 w-4" />
                              {item.comboGroups?.length > 0
                                ? 'Armar paquete'
                                : requiresModal
                                  ? 'Elegir opciones'
                                  : 'Agregar al pedido'}
                            </button>

                            {!requiresModal && (
                              <button
                                type="button"
                                tabIndex={isActive ? 0 : -1}
                                onClick={() => onSelectProduct(item)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/12"
                              >
                                Cambios o notas
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Controles del carrusel + pausa accesible */}
            {hasMultipleFeatured && (
              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrevFeatured}
                    aria-label="Promoción o producto anterior"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
                  >
                    <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? 'Reanudar carrusel' : 'Pausar carrusel'}
                    aria-pressed={isPaused}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    {isPaused ? (
                      <Play aria-hidden="true" className="h-4 w-4" />
                    ) : (
                      <Pause aria-hidden="true" className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2" role="tablist" aria-label="Destacados">
                  {featuredProducts.map((item, idx) => {
                    const isActive = idx === featuredIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Ver ${item.name}`}
                        onClick={() => setFeaturedIndex(idx)}
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          isActive ? 'w-7' : 'w-2.5 bg-white/35 hover:bg-white/60'
                        }`}
                        style={
                          isActive ? { backgroundColor: 'var(--brand-accent)' } : undefined
                        }
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={goNextFeatured}
                  aria-label="Siguiente promoción o producto"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
                >
                  <ChevronRight aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </header>
  );
}
