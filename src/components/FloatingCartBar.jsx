import { ShoppingBag, ChevronRight } from 'lucide-react';
import { formatPrice } from '../utils/formatCurrency.js';

export function FloatingCartBar({ totalItems, subtotal, currencySymbol, onOpenCheckout }) {
  if (totalItems <= 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-4 sm:pb-6">
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={onOpenCheckout}
          className="pointer-events-auto flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-white shadow-xl transition hover:brightness-110 active:scale-[0.99]"
          style={{ backgroundColor: 'var(--brand-dark)' }}
        >
          <div className="flex items-center gap-3">
            <span
              className="tabular-nums flex h-9 min-w-9 items-center justify-center rounded-xl px-2.5 text-sm font-extrabold text-white"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              {totalItems}
            </span>
            <div className="text-left">
              <p className="text-sm font-bold leading-tight">Ver mi pedido</p>
              <p className="text-xs text-white/75">
                {totalItems === 1 ? '1 platillo en tu orden' : `${totalItems} platillos en tu orden`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="tabular-nums text-base font-extrabold sm:text-lg"
              style={{ color: 'var(--brand-accent)' }}
            >
              {formatPrice(subtotal, currencySymbol)}
            </span>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--brand-secondary)' }}
            >
              <ShoppingBag className="hidden h-4 w-4 text-white sm:block" />
              <ChevronRight className="h-4 w-4 text-white sm:hidden" />
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
