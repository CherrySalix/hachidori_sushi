import { Flame, Plus } from 'lucide-react';
import { formatPrice } from '../utils/formatCurrency.js';

export function ProductCard({
  product,
  currencySymbol,
  quantityInCart,
  onQuickAdd,
  onOpenDetail,
}) {
  const hasExtras = Array.isArray(product.extras) && product.extras.length > 0;
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const hasCombo = Array.isArray(product.comboGroups) && product.comboGroups.length > 0;
  const requiresModal = hasExtras || hasVariants || hasCombo;

  const summaryText =
    product.inside || product.outside
      ? [
          product.inside ? `PD: ${product.inside}` : null,
          product.outside ? `PF: ${product.outside}` : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : product.description;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-black/8 bg-[var(--brand-surface)] shadow-xs transition-shadow hover:shadow-md">
      {/* Botón rápido + sobre la esquina inferior derecha de la imagen */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/5">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          aria-label={`Ver detalle de ${product.name}`}
          className="block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          style={{ outlineColor: 'var(--brand-primary)' }}
        >
          <img
            src={product.image}
            alt={product.name}
            width={240}
            height={180}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {product.badge && (
          <span
            className="pointer-events-none absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs"
            style={{
              backgroundColor:
                product.badge === 'Por Temporada'
                  ? 'var(--brand-accent)'
                  : 'rgba(15, 20, 23, 0.85)',
              color: product.badge === 'Por Temporada' ? '#111315' : '#FFFFFF',
            }}
          >
            {product.badge}
          </span>
        )}

        {quantityInCart > 0 && (
          <span
            aria-label={`${quantityInCart} en el carrito`}
            className="tabular-nums pointer-events-none absolute top-2 right-2 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold text-white shadow-sm"
            style={{ backgroundColor: 'var(--brand-secondary)' }}
          >
            {quantityInCart}
          </span>
        )}

        <button
          type="button"
          onClick={() => (requiresModal ? onOpenDetail(product) : onQuickAdd(product))}
          aria-label={
            requiresModal
              ? `Elegir ${hasVariants ? 'opciones' : 'extras'} para ${product.name}`
              : `Agregar ${product.name} al carrito`
          }
          className="absolute right-2 bottom-2 flex h-11 w-11 items-center justify-center rounded-full text-white shadow-md transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: 'var(--brand-primary)',
            outlineColor: 'var(--brand-dark)',
          }}
        >
          <Plus aria-hidden="true" className="h-4.5 w-4.5 stroke-[2.5]" />
        </button>
      </div>

      {/* Información: Título -> Precio -> Descripción corta */}
      <button
        type="button"
        onClick={() => onOpenDetail(product)}
        className="flex flex-1 flex-col gap-1 p-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] sm:p-3"
        style={{ outlineColor: 'var(--brand-primary)' }}
      >
        <div className="flex items-start gap-1">
          <h3 className="line-clamp-2 flex-1 text-sm font-bold leading-snug text-[var(--brand-ink)] sm:text-[15px]">
            {product.name}
          </h3>
          {product.spicy && (
            <Flame
              aria-label="Contiene picante"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="tabular-nums text-sm font-extrabold sm:text-[15px]"
            style={{ color: 'var(--brand-primary)' }}
          >
            {formatPrice(product.price, currencySymbol)}
          </span>

          {(hasExtras || hasVariants || hasCombo) && (
            <span
              className="text-[10px] font-semibold sm:text-[11px]"
              style={{ color: 'var(--brand-secondary)' }}
            >
              {hasCombo ? '+ Armar' : hasVariants && !hasExtras ? '+ Opciones' : '+ Extras'}
            </span>
          )}
        </div>

        {summaryText && (
          <p className="line-clamp-2 text-[11px] leading-snug text-[var(--brand-muted)] sm:text-xs">
            {summaryText}
          </p>
        )}
      </button>
    </article>
  );
}
