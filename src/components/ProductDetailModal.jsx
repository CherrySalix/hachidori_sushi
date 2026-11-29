import { useEffect, useMemo, useState } from 'react';
import { Flame, Minus, Plus, X } from 'lucide-react';
import { formatPrice } from '../utils/formatCurrency.js';

function resolveGroupOptions(group, allProducts) {
  if (Array.isArray(group.options) && group.options.length > 0) {
    return group.options.map((opt) =>
      typeof opt === 'string' ? { id: opt, label: opt } : opt
    );
  }
  const categories = Array.isArray(group.fromCategories) ? group.fromCategories : [];
  const excluded = new Set(Array.isArray(group.excludeIds) ? group.excludeIds : []);
  return allProducts
    .filter(
      (p) =>
        p.available !== false &&
        categories.includes(p.category) &&
        !excluded.has(p.id)
    )
    .map((p) => ({ id: p.id, label: p.name }));
}

export function ProductDetailModal({
  product,
  allProducts = [],
  currencySymbol,
  quickNoteSuggestions,
  itemNotePlaceholder = 'Ej. Sin picante, sin queso crema, salsa aparte…',
  onClose,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [selectedExtras, setSelectedExtras] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [comboCounts, setComboCounts] = useState({});

  useEffect(() => {
    setQuantity(1);
    setNote('');
    setSelectedExtras([]);
    setComboCounts({});
    setSelectedVariant(
      Array.isArray(product?.variants) && product.variants.length > 0
        ? product.variants[0]
        : null
    );
  }, [product?.id]);

  useEffect(() => {
    if (!product) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  const resolvedComboGroups = useMemo(() => {
    if (!Array.isArray(product?.comboGroups)) return [];
    return product.comboGroups.map((group) => ({
      ...group,
      resolvedOptions: resolveGroupOptions(group, allProducts),
    }));
  }, [product, allProducts]);

  if (!product || product.available === false) return null;

  const getGroupTotal = (groupId) =>
    Object.values(comboCounts[groupId] || {}).reduce((sum, n) => sum + n, 0);

  const totalRequiredPick = resolvedComboGroups.reduce((sum, g) => sum + g.pick, 0);
  const totalPicked = resolvedComboGroups.reduce(
    (sum, g) => sum + getGroupTotal(g.id),
    0
  );
  const isComboComplete = resolvedComboGroups.every(
    (g) => getGroupTotal(g.id) === g.pick
  );

  const updateComboOption = (groupId, optionLabel, delta, maxPick) => {
    setComboCounts((prev) => {
      const currentGroup = { ...(prev[groupId] || {}) };
      const currentSum = Object.values(currentGroup).reduce((sum, n) => sum + n, 0);
      const currentVal = currentGroup[optionLabel] || 0;
      const nextVal = currentVal + delta;

      if (nextVal < 0) return prev;
      if (delta > 0 && currentSum >= maxPick) return prev;

      if (nextVal === 0) {
        delete currentGroup[optionLabel];
      } else {
        currentGroup[optionLabel] = nextVal;
      }
      return { ...prev, [groupId]: currentGroup };
    });
  };

  const toggleQuickTag = (tag) => {
    const parts = note
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const exists = parts.some((p) => p.toLowerCase() === tag.toLowerCase());
    if (exists) {
      setNote(
        parts
          .filter((p) => p.toLowerCase() !== tag.toLowerCase())
          .join(', ')
      );
    } else {
      setNote([...parts, tag].join(', '));
    }
  };

  const toggleExtra = (extra) => {
    setSelectedExtras((prev) =>
      prev.some((e) => e.id === extra.id)
        ? prev.filter((e) => e.id !== extra.id)
        : [...prev, extra]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isComboComplete) return;

    const selectedCombo = resolvedComboGroups.map((group) => {
      const groupMap = comboCounts[group.id] || {};
      return {
        groupId: group.id,
        label: group.label,
        choices: Object.entries(groupMap)
          .filter(([, count]) => count > 0)
          .map(([label, count]) => ({ label, quantity: count })),
      };
    });

    onAddToCart(product, quantity, note, selectedExtras, selectedVariant, selectedCombo);
    onClose();
  };

  const baseUnitPrice = selectedVariant
    ? selectedVariant.price !== undefined
      ? Number(selectedVariant.price)
      : Number(product.price) + Number(selectedVariant.priceDelta || 0)
    : Number(product.price);
  const extrasUnitTotal = selectedExtras.reduce((sum, e) => sum + Number(e.price || 0), 0);
  const totalLinePrice = (baseUnitPrice + extrasUnitTotal) * quantity;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-[var(--brand-surface)] shadow-2xl sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-52 w-full bg-black/10 sm:h-60">
          <img
            src={product.image}
            alt={product.name}
            width={512}
            height={240}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle del producto"
            className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/85"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
          {product.badge && (
            <span
              className="absolute bottom-3 left-4 rounded-full px-3 py-1 text-xs font-bold shadow"
              style={{
                backgroundColor: 'var(--brand-accent)',
                color: '#111315',
              }}
            >
              {product.badge}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2
                id="product-modal-title"
                className="text-xl font-extrabold text-[var(--brand-ink)] sm:text-2xl"
              >
                {product.name}
              </h2>
              <span
                className="tabular-nums text-xl font-extrabold"
                style={{ color: 'var(--brand-primary)' }}
              >
                {formatPrice(baseUnitPrice, currencySymbol)}
              </span>
            </div>

            {product.spicy && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-orange-700">
                <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                Incluye picante (puedes pedirlo sin picante abajo)
              </p>
            )}

            <div className="mt-3 space-y-1 text-sm text-[var(--brand-muted)]">
              {product.inside && (
                <p>
                  <strong className="text-[var(--brand-ink)]">Por dentro (PD):</strong>{' '}
                  {product.inside}
                </p>
              )}
              {product.outside && (
                <p>
                  <strong className="text-[var(--brand-ink)]">Por fuera (PF):</strong>{' '}
                  {product.outside}
                </p>
              )}
              {product.description && <p className="pt-1">{product.description}</p>}
            </div>
          </div>

          {/* Grupos armables de promoción / paquete */}
          {resolvedComboGroups.length > 0 && (
            <div className="space-y-4">
              {resolvedComboGroups.map((group) => {
                const picked = getGroupTotal(group.id);
                const done = picked === group.pick;
                return (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-black/10 bg-[var(--brand-bg)] p-3.5"
                  >
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[var(--brand-ink)]">{group.label}</p>
                      <span
                        className="tabular-nums shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                        style={{
                          backgroundColor: done
                            ? 'var(--brand-secondary)'
                            : 'var(--brand-muted)',
                        }}
                      >
                        {picked}/{group.pick}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {group.resolvedOptions.map((opt) => {
                        const count = comboCounts[group.id]?.[opt.label] || 0;
                        return (
                          <div
                            key={opt.id}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 ${
                              count > 0
                                ? 'border-[var(--brand-secondary)] bg-white'
                                : 'border-black/8 bg-white/80'
                            }`}
                          >
                            <span className="text-xs font-medium text-[var(--brand-ink)] sm:text-sm">
                              {opt.label}
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateComboOption(group.id, opt.label, -1, group.pick)
                                }
                                disabled={count === 0}
                                aria-label={`Quitar ${opt.label}`}
                                className="flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-[var(--brand-bg)] text-[var(--brand-ink)] disabled:opacity-35"
                              >
                                <Minus aria-hidden="true" className="h-3.5 w-3.5" />
                              </button>
                              <span className="tabular-nums min-w-6 text-center text-sm font-bold">
                                {count}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateComboOption(group.id, opt.label, 1, group.pick)
                                }
                                disabled={picked >= group.pick}
                                aria-label={`Agregar ${opt.label}`}
                                className="flex h-10 w-10 items-center justify-center rounded-lg text-white disabled:opacity-35"
                                style={{ backgroundColor: 'var(--brand-secondary)' }}
                              >
                                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Variantes excluyentes */}
          {Array.isArray(product.variants) && product.variants.length > 0 && (
            <fieldset>
              <legend className="text-sm font-bold text-[var(--brand-ink)]">
                {product.variantsLabel || 'Elige una opción'}
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {product.variants.map((variant) => {
                  const checked = selectedVariant?.id === variant.id;
                  const optionPrice =
                    variant.price !== undefined
                      ? Number(variant.price)
                      : Number(product.price) + Number(variant.priceDelta || 0);
                  return (
                    <label
                      key={variant.id}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                        checked
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/8 font-semibold text-[var(--brand-ink)]'
                          : 'border-black/12 bg-[var(--brand-bg)] text-[var(--brand-ink)] hover:border-black/25'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`variant-${product.id}`}
                          checked={checked}
                          onChange={() => setSelectedVariant(variant)}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                        <span>{variant.label}</span>
                      </span>
                      <span
                        className="tabular-nums shrink-0 font-bold"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        {formatPrice(optionPrice, currencySymbol)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Extras con costo adicional */}
          {Array.isArray(product.extras) && product.extras.length > 0 && (
            <div>
              <p className="text-sm font-bold text-[var(--brand-ink)]">
                Agrega extras a tu platillo (opcional)
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {product.extras.map((extra) => {
                  const checked = selectedExtras.some((e) => e.id === extra.id);
                  return (
                    <label
                      key={extra.id}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                        checked
                          ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary)]/10 font-semibold text-[var(--brand-ink)]'
                          : 'border-black/12 bg-[var(--brand-bg)] text-[var(--brand-ink)] hover:border-black/25'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExtra(extra)}
                          className="h-4 w-4 accent-[var(--brand-secondary)]"
                        />
                        <span>{extra.label}</span>
                      </span>
                      <span
                        className="tabular-nums shrink-0 font-bold"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        +{formatPrice(extra.price, currencySymbol)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Alergias o cambios por producto */}
          <div>
            <label
              htmlFor="product-note-input"
              className="block text-sm font-bold text-[var(--brand-ink)]"
            >
              Notas, alergias o cambios en este platillo
            </label>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {quickNoteSuggestions.map((tag) => {
                const selected = note
                  .toLowerCase()
                  .split(',')
                  .map((s) => s.trim())
                  .includes(tag.toLowerCase());
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleQuickTag(tag)}
                    className={`min-h-[44px] rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                      selected
                        ? 'text-white'
                        : 'border border-black/12 bg-[var(--brand-bg)] text-[var(--brand-ink)] hover:border-black/25'
                    }`}
                    style={
                      selected
                        ? { backgroundColor: 'var(--brand-secondary)' }
                        : undefined
                    }
                  >
                    {selected ? `✓ ${tag}` : `+ ${tag}`}
                  </button>
                );
              })}
            </div>

            <textarea
              id="product-note-input"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={itemNotePlaceholder}
              className="mt-3 w-full rounded-xl border border-black/15 bg-[var(--brand-bg)] px-3.5 py-2.5 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] focus:border-[var(--brand-secondary)] focus:bg-white focus-visible:ring-2 focus-visible:ring-[var(--brand-secondary)]/25 focus:outline-none"
            />
          </div>

          {/* Cantidad y CTA */}
          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center rounded-xl border border-black/15 bg-[var(--brand-bg)]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Disminuir cantidad"
                className="flex h-12 w-11 items-center justify-center rounded-l-xl text-[var(--brand-ink)] hover:bg-black/5"
              >
                <Minus aria-hidden="true" className="h-4 w-4" />
              </button>
              <span className="tabular-nums min-w-8 text-center text-base font-bold text-[var(--brand-ink)]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Aumentar cantidad"
                className="flex h-12 w-11 items-center justify-center rounded-r-xl text-[var(--brand-ink)] hover:bg-black/5"
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <button
              type="submit"
              disabled={!isComboComplete}
              className="tabular-nums flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              {isComboComplete
                ? `Agregar al pedido · ${formatPrice(totalLinePrice, currencySymbol)}`
                : `Completa tu paquete (${totalPicked}/${totalRequiredPick})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
