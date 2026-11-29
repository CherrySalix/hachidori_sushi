import { useCallback, useEffect, useMemo, useState } from 'react';

function createLineId(productId, note = '', extras = [], variant = null, combo = []) {
  const cleanNote = String(note ?? '').trim().toLowerCase();
  const variantKey = variant?.id ? String(variant.id) : '';
  const extrasKey = [...extras]
    .map((e) => e.id)
    .sort()
    .join(',');
  const comboKey = [...combo]
    .map(
      (g) =>
        `${g.groupId}:${[...g.choices]
          .map((c) => `${c.label}=${c.quantity}`)
          .sort()
          .join('+')}`
    )
    .sort()
    .join('|');
  return `${productId}::${variantKey}::${extrasKey}::${comboKey}::${cleanNote}`;
}

function readStoredState(storageKey) {
  if (typeof window === 'undefined') {
    return { items: [], generalNote: '' };
  }
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { items: [], generalNote: '' };
    const parsed = JSON.parse(raw);
    return {
      items: Array.isArray(parsed?.items) ? parsed.items : [],
      generalNote: typeof parsed?.generalNote === 'string' ? parsed.generalNote : '',
    };
  } catch {
    return { items: [], generalNote: '' };
  }
}

export function useCart(storageKey) {
  const [state, setState] = useState(() => readStoredState(storageKey));

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Silencioso si el almacenamiento está lleno o restringido
    }
  }, [storageKey, state]);

  const addItem = useCallback(
    (
      product,
      quantity = 1,
      note = '',
      selectedExtras = [],
      selectedVariant = null,
      selectedCombo = []
    ) => {
      if (!product || product.available === false) return;
      const trimmedNote = String(note ?? '').trim();
      const qty = Math.max(1, Number(quantity) || 1);

      const cleanVariant = selectedVariant
        ? {
            id: selectedVariant.id,
            label: selectedVariant.label,
            price:
              selectedVariant.price !== undefined
                ? Number(selectedVariant.price)
                : Number(product.price) + Number(selectedVariant.priceDelta || 0),
          }
        : null;

      const cleanCombo = Array.isArray(selectedCombo)
        ? selectedCombo
            .filter((g) => Array.isArray(g.choices) && g.choices.length > 0)
            .map((g) => ({
              groupId: g.groupId,
              label: g.label,
              choices: g.choices.map((c) => ({ label: c.label, quantity: Number(c.quantity) })),
            }))
        : [];

      const basePrice = cleanVariant ? cleanVariant.price : Number(product.price);
      const cleanExtras = Array.isArray(selectedExtras)
        ? selectedExtras.map((e) => ({ id: e.id, label: e.label, price: Number(e.price) || 0 }))
        : [];
      const extrasTotal = cleanExtras.reduce((sum, e) => sum + e.price, 0);
      const unitPrice = basePrice + extrasTotal;
      const lineId = createLineId(
        product.id,
        trimmedNote,
        cleanExtras,
        cleanVariant,
        cleanCombo
      );

      setState((prev) => {
        const existingIndex = prev.items.findIndex((item) => item.lineId === lineId);
        if (existingIndex >= 0) {
          const updated = [...prev.items];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + qty,
          };
          return { ...prev, items: updated };
        }

        return {
          ...prev,
          items: [
            ...prev.items,
            {
              lineId,
              id: product.id,
              name: product.name,
              basePrice,
              price: unitPrice,
              variant: cleanVariant,
              extras: cleanExtras,
              combo: cleanCombo,
              image: product.image,
              quantity: qty,
              note: trimmedNote,
            },
          ],
        };
      });
    },
    []
  );

  const updateQuantity = useCallback((lineId, delta) => {
    setState((prev) => {
      const nextItems = prev.items
        .map((item) =>
          item.lineId === lineId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);
      return { ...prev, items: nextItems };
    });
  }, []);

  const updateItemNote = useCallback((lineId, nextNote) => {
    const trimmed = String(nextNote ?? '').trim();
    setState((prev) => {
      const target = prev.items.find((item) => item.lineId === lineId);
      if (!target) return prev;

      const nextLineId = createLineId(
        target.id,
        trimmed,
        target.extras || [],
        target.variant || null,
        target.combo || []
      );
      if (nextLineId === lineId) {
        return {
          ...prev,
          items: prev.items.map((item) =>
            item.lineId === lineId ? { ...item, note: trimmed } : item
          ),
        };
      }

      const duplicate = prev.items.find((item) => item.lineId === nextLineId);
      if (duplicate) {
        return {
          ...prev,
          items: prev.items
            .filter((item) => item.lineId !== lineId)
            .map((item) =>
              item.lineId === nextLineId
                ? { ...item, quantity: item.quantity + target.quantity }
                : item
            ),
        };
      }

      return {
        ...prev,
        items: prev.items.map((item) =>
          item.lineId === lineId
            ? { ...item, lineId: nextLineId, note: trimmed }
            : item
        ),
      };
    });
  }, []);

  const removeItem = useCallback((lineId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.lineId !== lineId),
    }));
  }, []);

  const setGeneralNote = useCallback((generalNote) => {
    setState((prev) => ({ ...prev, generalNote }));
  }, []);

  const clearCart = useCallback(() => {
    setState({ items: [], generalNote: '' });
  }, []);

  const totalItems = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items]
  );

  const subtotal = useMemo(
    () => state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [state.items]
  );

  const getProductQuantity = useCallback(
    (productId) =>
      state.items
        .filter((item) => item.id === productId)
        .reduce((sum, item) => sum + item.quantity, 0),
    [state.items]
  );

  return {
    items: state.items,
    generalNote: state.generalNote,
    totalItems,
    subtotal,
    addItem,
    updateQuantity,
    updateItemNote,
    removeItem,
    setGeneralNote,
    clearCart,
    getProductQuantity,
  };
}
