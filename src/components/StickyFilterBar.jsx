import { Search, X } from 'lucide-react';

export function StickyFilterBar({
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  totalResults,
  searchPlaceholder = 'Buscar platillo o ingrediente…',
}) {
  return (
    <div
      className="sticky top-0 z-30 border-b border-black/10 shadow-xs"
      style={{ backgroundColor: 'var(--brand-bg)' }}
    >
      <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6">
        {/* Buscador */}
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-4.5 w-4.5"
            style={{ color: 'var(--brand-muted)' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Buscar productos en el menú"
            className="min-h-[44px] w-full rounded-xl border border-black/12 bg-white py-2.5 pr-12 pl-10 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] focus:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/25 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-0.5 flex h-11 w-11 items-center justify-center rounded-lg text-[var(--brand-muted)] transition hover:bg-black/5 hover:text-[var(--brand-ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Pestañas de categorías */}
        <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                aria-pressed={isActive}
                className={`min-h-[44px] shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-[0.98] ${
                  isActive
                    ? 'text-white shadow-xs'
                    : 'border border-black/10 bg-white text-[var(--brand-ink)] hover:border-black/25'
                }`}
                style={
                  isActive
                    ? { backgroundColor: 'var(--brand-primary)' }
                    : undefined
                }
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {searchQuery.trim() !== '' && (
          <p className="mt-2 text-xs font-medium" style={{ color: 'var(--brand-muted)' }}>
            {totalResults === 0
              ? 'No encontramos platillos con esa búsqueda.'
              : `${totalResults} ${totalResults === 1 ? 'resultado' : 'resultados'} para "${searchQuery.trim()}"`}
          </p>
        )}
      </div>
    </div>
  );
}
