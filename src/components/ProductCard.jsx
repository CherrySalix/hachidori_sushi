import { Flame, MessageSquarePlus, Plus } from 'lucide-react';
import { formatPrice } from '../utils/formatCurrency.js';

export function ProductCard({
  product,
  currencySymbol,
  quantityInCart,
  onQuickAdd,
  onOpenDetail,
}) {
  return (
    <article
      className="flex flex-col justify-between overflow-hidden rounded-2xl border border-black/8 bg-[var(--brand-surface)] shadow-xs transition hover:shadow-md"
    >
      {/* Parte superior: Imagen + Info */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetail(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetail(product);
          }
        }}
        className="flex cursor-pointer gap-3.5 p-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] sm:flex-col sm:gap-3 sm:p-4"
        style={{ outlineColor: 'var(--brand-primary)' }}
      >
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-black/5 sm:h-48 sm:w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
          />
          {product.badge && (
            <span
              className="absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs"
              style={{
                backgroundColor:
                  product.badge === 'Por Temporada'
                    ? 'var(--brand-accent)'
                    : 'var(--brand-dark)',
                color: product.badge === 'Por Temporada' ? '#111315' : '#FFFFFF',
              }}
            >
              {product.badge}
            </span>
          )}
          {quantityInCart > 0 && (
            <span
              className="tabular-nums absolute right-2 bottom-2 flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-extrabold text-white shadow-sm"
              style={{ backgroundColor: 'var(--brand-secondary)' }}
            >
              {quantityInCart}
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold leading-snug text-[var(--brand-ink)] sm:text-lg">
                {product.name}
              </h3>
              {product.spicy && (
                <Flame
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-600"
                  aria-label="Contiene picante"
                />
              )}
            </div>

            <div className="mt-1.5 space-y-0.5 text-xs leading-relaxed text-[var(--brand-muted)] sm:text-sm">
              {product.inside && (
                <p className="line-clamp-2">
                  <strong className="font-semibold text-[var(--brand-ink)]">PD:</strong>{' '}
                  {product.inside}
                </p>
              )}
              {product.outside && (
                <p className="line-clamp-2">
                  <strong className="font-semibold text-[var(--brand-ink)]">PF:</strong>{' '}
                  {product.outside}
                </p>
              )}
              {!product.inside && !product.outside && product.description && (
                <p className="line-clamp-2">{product.description}</p>
              )}
            </div>
          </div>

          <p
            className="tabular-nums mt-2 text-base font-extrabold sm:mt-3 sm:text-lg"
            style={{ color: 'var(--brand-primary)' }}
          >
            {formatPrice(product.price, currencySymbol)}
          </p>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2 border-t border-black/6 px-3.5 py-2.5 sm:px-4">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-black/12 bg-[var(--brand-bg)] px-3 py-2 text-xs font-semibold text-[var(--brand-ink)] transition hover:border-black/25 active:scale-[0.98] sm:text-sm"
        >
          <MessageSquarePlus className="h-4 w-4" style={{ color: 'var(--brand-secondary)' }} />
          Notas / Alergias
        </button>
        <button
          type="button"
          onClick={() => onQuickAdd(product)}
          aria-label={`Agregar ${product.name} rápido`}
          className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl px-4 py-2 text-sm font-bold text-white transition active:scale-[0.97]"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="h-4 w-4" />
          Agregar
        </button>
      </div>
    </article>
  );
}
