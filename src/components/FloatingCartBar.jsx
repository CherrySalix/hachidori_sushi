import { ShoppingCart } from 'lucide-react';
import { formatPrice } from '../utils/formatCurrency.js';

export function FloatingCartBar({ totalItems, subtotal, currencySymbol, onOpenCheckout }) {
  if (totalItems <= 0) return null;

  return (
    <button
      type="button"
      onClick={onOpenCheckout}
      aria-label={`Ver carrito (${totalItems} artículos, subtotal estimado ${formatPrice(
        subtotal,
        currencySymbol
      )})`}
      className="fixed right-4 bottom-5 z-40 flex h-15 w-15 items-center justify-center rounded-full text-white shadow-xl ring-2 ring-white/20 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 sm:right-6 sm:bottom-6"
      style={{
        backgroundColor: 'var(--brand-dark)',
        outlineColor: 'var(--brand-primary)',
      }}
    >
      <ShoppingCart aria-hidden="true" className="h-6 w-6" />
      <span
        className="tabular-nums absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-extrabold text-white shadow-sm ring-2 ring-white"
        style={{ backgroundColor: 'var(--brand-primary)' }}
      >
        {totalItems}
      </span>
    </button>
  );
}
