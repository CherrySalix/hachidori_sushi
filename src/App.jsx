import { useEffect, useMemo, useState } from 'react';
import { businessConfig } from './config/businessConfig.js';
import { useCart } from './hooks/useCart.js';
import { filterProducts } from './utils/filterProducts.js';
import { HeaderHero } from './components/HeaderHero.jsx';
import { StickyFilterBar } from './components/StickyFilterBar.jsx';
import { ProductCard } from './components/ProductCard.jsx';
import { ProductDetailModal } from './components/ProductDetailModal.jsx';
import { FloatingCartBar } from './components/FloatingCartBar.jsx';
import { CheckoutDrawer } from './components/CheckoutDrawer.jsx';
import { Footer } from './components/Footer.jsx';

export function App() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const cart = useCart(businessConfig.storageKey);

  // Inyecta los tokens de paleta definidos en businessConfig.js
  useEffect(() => {
    const root = document.documentElement;
    const { theme } = businessConfig;
    root.style.setProperty('--brand-bg', theme.bg);
    root.style.setProperty('--brand-surface', theme.surface);
    root.style.setProperty('--brand-dark', theme.dark);
    root.style.setProperty('--brand-ink', theme.ink);
    root.style.setProperty('--brand-muted', theme.muted);
    root.style.setProperty('--brand-primary', theme.primary);
    root.style.setProperty('--brand-secondary', theme.secondary);
    root.style.setProperty('--brand-accent', theme.accent);
  }, []);

  const featuredProduct = useMemo(
    () =>
      businessConfig.products.find((p) => p.featured) ||
      businessConfig.products[0],
    []
  );

  const filteredProducts = useMemo(
    () =>
      filterProducts(businessConfig.products, {
        categoryId: activeCategory,
        query: searchQuery,
      }),
    [activeCategory, searchQuery]
  );

  const showToast = (text) => {
    setToastMessage(text);
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => setToastMessage(''), 2200);
  };

  const handleQuickAdd = (product) => {
    cart.addItem(product, 1, '');
    showToast(`Agregado: ${product.name}`);
  };

  const handleModalAdd = (product, quantity, note) => {
    cart.addItem(product, quantity, note);
    showToast(`Agregado (${quantity}x): ${product.name}`);
  };

  const activeCategoryLabel =
    businessConfig.categories.find((c) => c.id === activeCategory)?.label ||
    'Menú';

  return (
    <div className="min-h-dvh flex flex-col">
      <HeaderHero
        config={businessConfig}
        featuredProduct={featuredProduct}
        onSelectProduct={setSelectedProduct}
        onQuickAdd={handleQuickAdd}
      />

      <StickyFilterBar
        categories={businessConfig.categories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalResults={filteredProducts.length}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 sm:px-6">
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 className="text-xl font-extrabold text-[var(--brand-ink)] sm:text-2xl">
            {activeCategoryLabel}
          </h2>
          <span className="tabular-nums text-xs font-semibold text-[var(--brand-muted)]">
            {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'opción' : 'opciones'}
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-black/10 bg-white p-8 text-center">
            <p className="text-base font-bold text-[var(--brand-ink)]">
              No encontramos platillos con "{searchQuery}"
            </p>
            <p className="mt-1 text-sm text-[var(--brand-muted)]">
              Prueba buscando otro ingrediente o vuelve a ver todos los productos.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold text-white"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              Ver todo el menú
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currencySymbol={businessConfig.business.currencySymbol}
                quantityInCart={cart.getProductQuantity(product.id)}
                onQuickAdd={handleQuickAdd}
                onOpenDetail={setSelectedProduct}
              />
            ))}
          </div>
        )}
      </main>

      <Footer config={businessConfig} />

      {/* Notificación rápida al agregar producto */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-4 right-4 z-50 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg"
          style={{ backgroundColor: 'var(--brand-secondary)' }}
        >
          {toastMessage}
        </div>
      )}

      <FloatingCartBar
        totalItems={cart.totalItems}
        subtotal={cart.subtotal}
        currencySymbol={businessConfig.business.currencySymbol}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
      />

      <ProductDetailModal
        product={selectedProduct}
        currencySymbol={businessConfig.business.currencySymbol}
        quickNoteSuggestions={businessConfig.quickNoteSuggestions}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleModalAdd}
      />

      <CheckoutDrawer
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        config={businessConfig}
        items={cart.items}
        generalNote={cart.generalNote}
        onGeneralNoteChange={cart.setGeneralNote}
        subtotal={cart.subtotal}
        onUpdateQuantity={cart.updateQuantity}
        onUpdateItemNote={cart.updateItemNote}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
      />
    </div>
  );
}

export default App;
